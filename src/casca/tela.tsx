import { ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { Children, Fragment } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type TelaProps = ComponentProps<"main"> & {
  /** O conteúdo sobe sobre a faixa (a `Faixa` leva `sobe` também). */
  sobe?: boolean;
  /** Sai num `<div>`: a casca do app já tem o `<main>` (a página só tem um). */
  semMain?: boolean;
};

/** A área da tela, embaixo da faixa. */
export function Tela({ sobe, semMain, className, ...resto }: TelaProps) {
  const classe = cn("db-page", sobe && "db-page--lift", className);
  if (semMain) return <div className={classe} {...(resto as ComponentProps<"div">)} />;
  return <main className={classe} {...resto} />;
}

export type CabecaDaTelaProps = Omit<ComponentProps<"div">, "title"> & {
  titulo: ReactNode;
  apoio?: ReactNode;
  /** Os botões da tela, à direita. */
  acoes?: ReactNode;
};

/** Título, apoio e ações no alto da tela, para apps de menu lateral (os de faixa usam o `CorpoDaFaixa`). */
export function CabecaDaTela({ titulo, apoio, acoes, className, children, ...resto }: CabecaDaTelaProps) {
  return (
    <div className={cn("db-pagehead", className)} {...resto}>
      <div>
        <h1 className="db-h1">{titulo}</h1>
        {apoio && <p>{apoio}</p>}
        {children}
      </div>
      {acoes && <div className="db-rowx">{acoes}</div>}
    </div>
  );
}

/** A trilha até a tela: os `ItemDaTrilha` em ordem; as setas entram sozinhas. */
export function Trilha({ className, children, "aria-label": rotulo = "Trilha", ...resto }: ComponentProps<"nav">) {
  const itens = Children.toArray(children);
  return (
    <nav className={cn("db-crumbs", className)} aria-label={rotulo} {...resto}>
      {itens.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <ChevronRight aria-hidden />}
          {item}
        </Fragment>
      ))}
    </nav>
  );
}

export type ItemDaTrilhaProps = ComponentProps<"span"> & {
  /** A tela aberta: o último item, em negrito e sem link. */
  atual?: boolean;
  /** O filho único (o `Link` do app) vira o item. */
  asChild?: boolean;
};

export function ItemDaTrilha({ atual, asChild, ...resto }: ItemDaTrilhaProps) {
  if (atual) return <b aria-current="page" {...resto} />;
  if (asChild) return <Slot.Root {...resto} />;
  return <span {...resto} />;
}
