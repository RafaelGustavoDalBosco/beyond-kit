"use client";

import type { ReactNode } from "react";

import { cn } from "../lib/cn";

// O cartão de um registro em grade, fora do quadro (os links compartilhados, os cadastros em cartões): a superfície
// branca de raio do grupo, com a cabeça (o que é e o título) e as ações dela à direita, o corpo e o pé.

/** A grade dos cartões: uma coluna no celular, `colunas` a partir de `lg`. */
export function GradeDeCartoes({ colunas = 1, className, children }: { colunas?: 1 | 2 | 3; className?: string; children: ReactNode }) {
  return (
    <div className={cn("grid grid-cols-1 gap-4", { 1: "", 2: "lg:grid-cols-2", 3: "md:grid-cols-2 xl:grid-cols-3" }[colunas], className)}>
      {children}
    </div>
  );
}

/** Um registro em cartão: `rotulo` é a linha de apoio sobre o `titulo` (o projeto, a chave, o selo do status); `acoes`
 * fica à direita da cabeça (o interruptor, o menu); o corpo vem nos filhos e o `pe` embaixo. `apagado` esmaece a
 * cabeça, o corpo e o pé, nunca as ações (o registro desligado, que ainda se liga dali). */
export function CartaoDeRegistro({
  rotulo,
  titulo,
  acoes,
  pe,
  apagado,
  className,
  children,
}: {
  rotulo?: ReactNode;
  titulo: ReactNode;
  acoes?: ReactNode;
  pe?: ReactNode;
  apagado?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const esmaece = apagado && "opacity-60";
  return (
    <article className={cn("flex flex-col gap-4 rounded-grupo bg-ficha p-5", className)}>
      <header className="flex items-start gap-4">
        <div className={cn("min-w-0 flex-1", esmaece)}>
          {rotulo && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-apoio text-texto-apoio">{rotulo}</div>}
          <h3 className={cn("m-0 text-enfase font-forte break-words", rotulo && "mt-1.5")}>{titulo}</h3>
        </div>
        {acoes && <div className="flex shrink-0 items-center gap-2">{acoes}</div>}
      </header>
      {children && <div className={cn("flex flex-col gap-4", esmaece)}>{children}</div>}
      {pe && <div className={cn("flex flex-wrap items-center gap-2 text-apoio text-texto-apoio", esmaece)}>{pe}</div>}
    </article>
  );
}
