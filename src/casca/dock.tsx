import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type DockProps = ComponentProps<"nav"> & {
  variante?: "escura" | "clara";
};

/** A navegação que flutua no pé da tela, em cápsula. */
export function Dock({ variante = "escura", className, "aria-label": rotulo = "Principal", ...resto }: DockProps) {
  return <nav className={cn("db-dock", variante === "clara" && "db-dock--light", className)} aria-label={rotulo} {...resto} />;
}

export type ItemDoDockProps = ComponentProps<"a"> & {
  /** A tela aberta. */
  ativo?: boolean;
  icone?: ReactNode;
  /** O filho único (o `Link` do app, com o texto dentro) vira o item. */
  asChild?: boolean;
};

export function ItemDoDock({ ativo, icone, asChild, className, children, ...resto }: ItemDoDockProps) {
  const Raiz = asChild ? Slot.Root : "a";
  return (
    <Raiz className={cn(ativo && "is-on", className)} aria-current={ativo ? "page" : undefined} {...resto}>
      {icone}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}
