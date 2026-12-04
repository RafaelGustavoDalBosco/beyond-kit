"use client";

import { Slot } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";

import type { TomDoEmblema } from "./emblema";
import type { Tom } from "./selo";

// O quadro (os clientes por situação, as tarefas por etapa), sobre os tokens: colunas no preenchimento, o ponto
// pequeno da cor da coluna, a contagem e a legenda de apoio, e os cartões brancos dentro, sem borda nem sombra.
// A troca Quadro/Lista é um `TrilhoDeAbas`.

const PONTO: Record<TomDoEmblema, string> = {
  neutro: "bg-neutro-500",
  acao: "bg-acao-viva",
  positivo: "bg-positivo",
  destaque: "bg-destaque",
  atencao: "bg-atencao",
  erro: "bg-erro",
  andamento: "bg-estado-andamento",
};

/** As colunas do quadro, lado a lado a partir de `lg`. */
export function Quadro({ colunas = 3, className, children }: { colunas?: 2 | 3 | 4 | 5; className?: string; children: ReactNode }) {
  return (
    <div className={cn("grid grid-cols-1 gap-3.5", { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" }[colunas], className)}>
      {children}
    </div>
  );
}

/** Uma coluna: o ponto da cor, o título, a contagem e a legenda; os cartões rolam dentro. */
export function ColunaDoQuadro({
  titulo,
  tom = "neutro",
  contagem,
  legenda,
  className,
  children,
}: {
  titulo: ReactNode;
  tom?: Exclude<Tom, "contorno"> | TomDoEmblema;
  contagem?: number | null;
  legenda?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex min-h-0 flex-col rounded-g bg-preenchimento p-2.5", className)}>
      <header className="mb-2.5 px-1.5 pt-0.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="m-0 flex min-w-0 items-center gap-2 text-base font-forte">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", PONTO[tom])} />
            <span className="truncate">{titulo}</span>
          </h2>
          {contagem != null && <span className="numero text-apoio text-texto-apoio">{contagem}</span>}
        </div>
        {legenda && <p className="m-0 mt-0.5 text-apoio text-texto-apoio">{legenda}</p>}
      </header>
      <div className="flex min-h-0 flex-col gap-2 overflow-y-auto">{children}</div>
    </section>
  );
}

/** Um cartão do quadro: a superfície branca, raio do grupo. Com `href` vira `<a>`, com `aoAbrir` vira botão e com `asChild`
 * o filho único (o `Link` do roteador) leva o visual. `acoes` (o "Pagar", o copiar) vão no pé, fora do clique do
 * cartão. `elevado` é o cartão à moda do Jira, para o quadro de arrastar: a sombra leve que cresce e sobe o cartão no
 * hover; por dentro, a `EtiquetaDoCartao`, o `TituloDoCartao`, as `MarcasDoCartao` e o `PeDoCartao`. */
export function CartaoDoQuadro({
  href,
  aoAbrir,
  asChild,
  acoes,
  elevado,
  className,
  children,
}: {
  href?: string;
  aoAbrir?: () => void;
  asChild?: boolean;
  acoes?: ReactNode;
  elevado?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const clicavel = href || aoAbrir || asChild;
  const cartao = cn(
    "block w-full rounded-grupo bg-ficha px-3.5 py-3 text-left text-base text-texto no-underline hover:no-underline",
    clicavel &&
      !elevado &&
      "cursor-pointer transition-[box-shadow] duration-(--dur-1) hover:shadow-[inset_0_0_0_999px_var(--hover)] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--acao-viva)]",
    elevado && "shadow-p",
    elevado &&
      clicavel &&
      "cursor-pointer transition-[box-shadow,translate] duration-(--dur-1) hover:-translate-y-0.5 hover:shadow-m focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--acao-viva)] motion-reduce:hover:translate-y-0",
    acoes && "relative",
    className,
  );
  // Com ações, o clique é de um alvo esticado sobre o cartão inteiro e as ações ficam por cima dele.
  const estilo = acoes
    ? "block w-full cursor-pointer text-left text-texto no-underline outline-none hover:no-underline after:absolute after:inset-0 after:rounded-grupo focus-visible:after:shadow-[inset_0_0_0_2px_var(--acao-viva)]"
    : cartao;
  const alvo = asChild ? (
    <Slot.Root className={estilo}>{children}</Slot.Root>
  ) : href ? (
    <a href={href} className={estilo}>
      {children}
    </a>
  ) : aoAbrir ? (
    <button type="button" onClick={aoAbrir} className={estilo}>
      {children}
    </button>
  ) : (
    <div className={estilo}>{children}</div>
  );
  if (!acoes) return alvo;
  return (
    <div className={cartao}>
      {alvo}
      <div className="relative z-10 mt-2.5 flex flex-wrap items-center gap-2 border-t border-borda-suave pt-2">{acoes}</div>
    </div>
  );
}

/** A etiqueta do alto do cartão elevado: o ponto na `cor` do cadastro (cor como dado, o projeto, o cliente) e o nome. */
export function EtiquetaDoCartao({ cor, className, children }: { cor?: string; className?: string; children: ReactNode }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5 rounded-p bg-mesa px-1.5 py-0.5 text-micro font-forte text-texto-secundario", className)}>
      <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: cor ?? "var(--texto-apoio)" }} />
      <span className="truncate">{children}</span>
    </span>
  );
}

/** O título do cartão, em até 3 linhas; `riscado` é o registro concluído. */
export function TituloDoCartao({ riscado, className, children }: { riscado?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cn("mt-2 line-clamp-3 text-base leading-snug font-forte text-texto", riscado && "line-through decoration-texto-apoio", className)}>
      {children}
    </div>
  );
}

/** As marcas curtas embaixo do título (a stack, as etiquetas), no neutro. */
export function MarcasDoCartao({ itens, className }: { itens: ReactNode[]; className?: string }) {
  if (!itens.length) return null;
  return (
    <div className={cn("mt-2 flex flex-wrap gap-1", className)}>
      {itens.map((m, i) => (
        <span key={i} className="rounded-p bg-preenchimento px-1.5 py-0.5 text-micro font-medio text-texto-secundario">
          {m}
        </span>
      ))}
    </div>
  );
}

/** O pé do cartão elevado, sobre o fio fino: o tipo, a chave, a prioridade e, à direita (depois de um
 * `<span className="flex-1" />`), o prazo, o progresso, o pai. */
export function PeDoCartao({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("mt-2.5 flex items-center gap-2 border-t border-borda-suave pt-2 text-micro font-forte text-texto-apoio", className)}>
      {children}
    </div>
  );
}
