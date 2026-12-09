// A conversa de um chamado (ou de qualquer registro com mensagens): balões em fila, um de cada lado.

import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

/** A fila de mensagens, na ordem em que foram escritas; cada uma é uma `MensagemDaConversa`. */
export function Conversa({ className, ...resto }: ComponentProps<"ol">) {
  return <ol className={cn("db-conversa", className)} {...resto} />;
}

export type MensagemDaConversaProps = Omit<ComponentProps<"li">, "title"> & {
  /** Quem escreveu ("Suporte", o nome da pessoa). */
  autor: ReactNode;
  /** Quando (a data e a hora já formatadas). */
  quando?: ReactNode;
  /** `esquerda` (padrão): o balão em cartão, de quem abriu. `direita`: o balão em fundo neutro, de quem responde. */
  lado?: "esquerda" | "direita";
};

/** Um balão da `Conversa`: o autor e a hora em cima, o texto embaixo (quebra linha como foi escrito). */
export function MensagemDaConversa({ autor, quando, lado = "esquerda", className, children, ...resto }: MensagemDaConversaProps) {
  return (
    <li className={cn("db-conversa__msg", lado === "direita" && "db-conversa__msg--direita", className)} {...resto}>
      <div className="db-conversa__quem">
        <b>{autor}</b>
        {quando && <span>{quando}</span>}
      </div>
      <div className="db-conversa__texto">{children}</div>
    </li>
  );
}
