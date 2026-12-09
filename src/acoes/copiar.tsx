import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

import { cn } from "../lib/cn";
import { avisar } from "../retorno/avisos";
import { Botao } from "./botao";
import type { BotaoProps } from "./botao";

export type CopiarProps = Omit<BotaoProps, "asChild" | "carregando" | "soIcone"> & {
  /** O que vai para a área de transferência. */
  texto: string;
  /** O nome do botão quando ele é só o ícone. */
  rotulo?: string;
  aoCopiar?: () => void;
  /** Quando o navegador recusa a cópia (página sem https, permissão negada). Sem ela, sai o `avisar.erro` "Não deu para copiar". */
  aoFalhar?: (erro: unknown) => void;
};

/** Copia um texto e mostra "Copiado" por 2 s. Sem filhos é só o ícone; com filhos, o texto troca por "Copiado". */
export function Copiar({ texto, rotulo = "Copiar", aoCopiar, aoFalhar, tipo = "fantasma", tamanho = "p", className, onClick, children, ...resto }: CopiarProps) {
  const [copiado, setCopiado] = useState(false);
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(relogio.current), []);

  async function copiar(evento: MouseEvent<HTMLButtonElement>) {
    onClick?.(evento);
    try {
      await navigator.clipboard.writeText(texto);
    } catch (erro) {
      if (aoFalhar) aoFalhar(erro);
      else avisar.erro("Não deu para copiar", { detalhe: "Selecione o texto e copie à mão." });
      return;
    }
    setCopiado(true);
    aoCopiar?.();
    clearTimeout(relogio.current);
    relogio.current = setTimeout(() => setCopiado(false), 2000);
  }

  const soIcone = children == null;
  const nome = copiado ? "Copiado" : rotulo;
  return (
    <Botao tipo={tipo} tamanho={tamanho} soIcone={soIcone} className={cn(tamanho === "p" && "db-sm", className)} aria-label={soIcone ? nome : undefined} title={soIcone ? nome : undefined} onClick={copiar} {...resto}>
      {copiado ? <Check aria-hidden /> : <Copy aria-hidden />}
      {!soIcone && (copiado ? "Copiado" : children)}
      <span role="status" className="sr-only">{copiado ? "Copiado" : ""}</span>
    </Botao>
  );
}
