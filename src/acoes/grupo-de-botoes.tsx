import type { ComponentProps } from "react";

import { cn } from "../lib/cn";

/** Botões colados num bloco só (voltar, mês, avançar). Os filhos são `Botao`. */
export function GrupoDeBotoes({ className, ...resto }: ComponentProps<"span">) {
  return <span role="group" className={cn("db-btngroup", className)} {...resto} />;
}
