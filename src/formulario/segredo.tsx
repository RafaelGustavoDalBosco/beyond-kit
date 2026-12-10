import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { Copiar } from "../acoes/copiar";
import { cn } from "../lib/cn";
import { Alerta } from "../retorno/alerta";
import { useGrupoDoCampo } from "./campo";

export type SegredoProps = Omit<ComponentProps<"div">, "children"> & {
  valor: string;
};

/** Um segredo (chave, token): mascarado até revelar, com copiar. Valor longo deixa os 4 últimos à vista. */
export function Segredo({ valor, className, ...resto }: SegredoProps) {
  const [revelado, setRevelado] = useState(false);
  const mascarado = "•".repeat(16) + (valor.length > 8 ? valor.slice(-4) : "");
  return (
    <div role="group" className={cn("db-secret", className)} {...useGrupoDoCampo()} {...resto}>
      <span>{revelado ? valor : mascarado}</span>
      <Botao soIcone tipo="fantasma" tamanho="p" className="db-sm" aria-label="Revelar" aria-pressed={revelado} onClick={() => setRevelado(!revelado)}>
        {revelado ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Botao>
      <Copiar texto={valor} />
    </div>
  );
}

export type SegredoRecemGeradoProps = Omit<ComponentProps<"div">, "children" | "title"> & {
  /** O que foi gerado ("Chave gerada", "Segredo do webhook"): o título do aviso e o nome do segredo. */
  rotulo: ReactNode;
  valor: string;
  /** A frase do "copie agora"; sem ela, "Copie agora: ele não será exibido de novo." */
  aviso?: ReactNode;
  /** Com ele, aparece o X; o produto some com o segredo ao fechar. */
  aoFechar?: () => void;
  /** O que mais o usuário precisa saber (onde gravar o segredo), depois do aviso. */
  children?: ReactNode;
};

/** O segredo recém-gerado, mostrado uma vez só: o aviso de atenção com o rótulo, o "copie agora", o `Segredo` e o fechar. */
export function SegredoRecemGerado({ rotulo, valor, aviso = "Copie agora: ele não será exibido de novo.", aoFechar, children, className, ...resto }: SegredoRecemGeradoProps) {
  const id = useId();
  return (
    <Alerta tom="atencao" titulo={<span id={id}>{rotulo}</span>} aoFechar={aoFechar} className={cn("db-segredo-novo", className)} {...resto}>
      <p>
        {aviso}
        {children != null && <> {children}</>}
      </p>
      <Segredo valor={valor} aria-labelledby={id} />
    </Alerta>
  );
}
