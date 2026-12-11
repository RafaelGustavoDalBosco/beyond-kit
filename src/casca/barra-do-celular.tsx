import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type BarraDoCelularProps = ComponentProps<"nav"> & {
  /**
   * Presa no pé da tela (`position: fixed`, com a folga do safe-area), por cima da casca: serve à casca em linha
   * (`MenuLateral`), onde a barra solta viraria item da linha. O conteúdo reserva a altura dela (`celular:pb-24`).
   */
  fixa?: boolean;
};

/** A navegação do celular, no pé da tela: até 5 itens (`ItemDaBarra`, ou `BotaoDaBarra` para o que abre algo), o último costuma ser "Mais". */
export function BarraDoCelular({ fixa, className, "aria-label": rotulo = "Principal", ...resto }: BarraDoCelularProps) {
  return <nav className={cn("db-tabbar", fixa && "db-tabbar--fixa", className)} aria-label={rotulo} {...resto} />;
}

export type ItemDaBarraProps = ComponentProps<"a"> & {
  /** A tela aberta. */
  ativo?: boolean;
  icone?: ReactNode;
  /** O filho único (o `Link` do app, com o texto dentro) vira o item. */
  asChild?: boolean;
};

export function ItemDaBarra({ ativo, icone, asChild, className, children, ...resto }: ItemDaBarraProps) {
  const Raiz = asChild ? Slot.Root : "a";
  return (
    <Raiz className={cn(ativo && "is-on", className)} aria-current={ativo ? "page" : undefined} {...resto}>
      {icone}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}

export type BotaoDaBarraProps = ComponentProps<"button"> & {
  /** Marca o botão como o item da tela aberta. */
  ativo?: boolean;
  icone?: ReactNode;
};

/** O item da barra que é botão e não link: o "Menu" que abre a gaveta do `MenuLateral` (com `aria-expanded`), o "Mais". */
export function BotaoDaBarra({ ativo, icone, className, type = "button", children, ...resto }: BotaoDaBarraProps) {
  return (
    <button type={type} className={cn(ativo && "is-on", className)} {...resto}>
      {icone}
      {children}
    </button>
  );
}
