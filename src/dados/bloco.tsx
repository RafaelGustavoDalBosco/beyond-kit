import type { ComponentProps } from "react";

import { cn } from "../lib/cn";

/** O bloco recuado: um resumo dentro do cartão ou do modal, num fundo mais fundo que o dele. */
export function BlocoRecuado({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-recuo", className)} {...resto} />;
}
