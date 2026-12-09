import { useLayoutEffect, useRef, useState } from "react";
import type { ChangeEvent, ComponentProps } from "react";

import { Entrada } from "./campo";
import { juntarRefs } from "./refs";

export type Mascara = "cpf" | "cnpj" | "cpfCnpj" | "telefone" | "cep" | "data" | "competencia";

const CPF = "###.###.###-##";
const CNPJ = "##.###.###/####-##";

const MAXIMO: Record<Mascara, number> = { cpf: 11, cnpj: 14, cpfCnpj: 14, telefone: 11, cep: 8, data: 8, competencia: 6 };

function padraoDe(mascara: Mascara, quantos: number) {
  switch (mascara) {
    case "cpf": return CPF;
    case "cnpj": return CNPJ;
    case "cpfCnpj": return CNPJ;
    case "telefone": return quantos > 10 ? "(##) #####-####" : "(##) ####-####";
    case "cep": return "#####-###";
    case "data": return "##/##/####";
    case "competencia": return "##/####";
  }
}

const COM_LETRAS: Record<Mascara, boolean> = { cpf: false, cnpj: true, cpfCnpj: true, telefone: false, cep: false, data: false, competencia: false };

/** Tira a máscara: só dígitos, ou dígitos e letras maiúsculas no CNPJ (o alfanumérico: 12 posições com letra ou dígito e os 2 dígitos verificadores). */
export function semMascara(mascara: Mascara, texto: string) {
  if (!COM_LETRAS[mascara]) return texto.replace(/\D/g, "").slice(0, MAXIMO[mascara]);
  const todos = texto.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let saida = "";
  for (const letra of todos) {
    if (saida.length >= 14) break;
    if (saida.length >= 12 && !/\d/.test(letra)) continue;
    saida += letra;
  }
  return saida;
}

const ehCnpj = (limpo: string) => limpo.length > 11 || /[A-Z]/.test(limpo);

/** Veste a máscara num valor, com ou sem máscara na entrada. O separador só aparece quando há algo depois dele. */
export function mascarar(mascara: Mascara, valor: string) {
  const limpo = semMascara(mascara, valor);
  const padrao = mascara === "cpfCnpj" ? (ehCnpj(limpo) ? CNPJ : CPF) : padraoDe(mascara, limpo.length);
  let saida = "";
  let i = 0;
  for (const letra of padrao) {
    if (i >= limpo.length) break;
    if (letra === "#") saida += limpo.charAt(i++);
    else saida += letra;
  }
  return saida;
}

/** A posição no texto logo depois do enésimo caractere do valor. */
function posicaoApos(texto: string, quantos: number) {
  if (quantos === 0) return 0;
  let vistos = 0;
  for (let i = 0; i < texto.length; i++) {
    if (/[A-Za-z0-9]/.test(texto.charAt(i)) && ++vistos === quantos) return i + 1;
  }
  return texto.length;
}

export type CampoMascaradoProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  mascara: Mascara;
  /** Com ou sem a máscara. */
  value?: string;
  defaultValue?: string;
  /** Recebe o valor sem a máscara: só dígitos, ou dígitos e letras maiúsculas no CNPJ. */
  aoMudar?: (valor: string) => void;
};

/** Entrada com máscara (CPF, CNPJ com letras, telefone, CEP, data, competência). O valor que sai vem sem a máscara. */
export function CampoMascarado({ mascara, value, defaultValue, aoMudar, ref, ...resto }: CampoMascaradoProps) {
  const [interno, setInterno] = useState(() => semMascara(mascara, defaultValue ?? ""));
  const texto = mascarar(mascara, value ?? interno);
  const no = useRef<HTMLInputElement>(null);
  const cursor = useRef<number | null>(null);

  // Quem edita no meio do valor continua no meio: o cursor volta para depois do mesmo dígito.
  useLayoutEffect(() => {
    if (cursor.current == null || !no.current) return;
    const posicao = posicaoApos(texto, cursor.current);
    no.current.setSelectionRange(posicao, posicao);
    cursor.current = null;
  });

  function mudar(evento: ChangeEvent<HTMLInputElement>) {
    const { value: digitado, selectionStart } = evento.target;
    const limpo = semMascara(mascara, digitado);
    cursor.current = semMascara(mascara, digitado.slice(0, selectionStart ?? digitado.length)).length;
    setInterno(limpo);
    aoMudar?.(limpo);
  }

  return <Entrada inputMode={COM_LETRAS[mascara] ? "text" : "numeric"} autoCapitalize={COM_LETRAS[mascara] ? "characters" : undefined} {...resto} ref={juntarRefs(no, ref)} value={texto} onChange={mudar} />;
}
