import type { ReactNode } from "react";

import { cn } from "../lib/cn";

// Os passos um embaixo do outro, com o número no círculo: as instruções de uma instalação, o roteiro de uma tarefa e,
// na coluna estreita, o progresso que as `Etapas` repartiriam em colunas (o rótulo quebraria palavra por palavra).

/** Um passo da `ListaDePassos`: o rótulo, a frase de apoio embaixo e, quando a lista acompanha uma tarefa, o estado
 * (o feito leva ✓ no verde, o atual o azul vivo, o pendente fica apagado). Sem `estado`, é instrução: o número neutro e
 * o texto em tinta. */
export type PassoDaLista = {
  rotulo: ReactNode;
  detalhe?: ReactNode;
  estado?: "feito" | "atual" | "pendente";
};

const CIRCULO = {
  instrucao: "bg-neutro-200 text-texto-apoio",
  feito: "bg-ok text-acao-sobre",
  atual: "bg-acao-viva text-acao-sobre",
  pendente: "bg-neutro-200 text-texto-apoio",
};

/**
 * A lista numerada de passos, um embaixo do outro: o número no círculo à esquerda e, ao lado, o rótulo (o nome de
 * tela em `<strong>` fica em peso forte; o `<code>` em algarismos tabulares) e o `detalhe` em letra de apoio. Com
 * `estado` nos passos, desenha o progresso como as `Etapas` (✓ no verde, o atual no azul vivo), mas em coluna.
 * `titulo` põe o nome da lista em cima; `compacto` aperta o círculo e a letra (a cena, a gaveta).
 */
export function ListaDePassos({
  itens,
  titulo,
  compacto,
  className,
}: {
  itens: PassoDaLista[];
  titulo?: ReactNode;
  compacto?: boolean;
  className?: string;
}) {
  const lista = (
    <ol
      className={cn(
        "m-0 flex list-none flex-col p-0 [&_code]:numero [&_code]:[overflow-wrap:anywhere] [&_strong]:font-forte",
        compacto ? "gap-1.5 text-apoio" : "gap-3 text-base",
        !titulo && className,
      )}
    >
      {itens.map((p, i) => {
        const tipo = p.estado ?? "instrucao";
        return (
          <li
            key={i}
            aria-current={p.estado === "atual" ? "step" : undefined}
            className={cn(
              "flex items-start leading-relaxed",
              compacto ? "gap-2" : "gap-3",
              tipo === "pendente" ? "text-texto-apoio" : "text-texto",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid shrink-0 place-items-center rounded-full text-micro font-forte",
                // o círculo acompanha a primeira linha do texto
                compacto ? "mt-0.5 size-5" : "size-6",
                CIRCULO[tipo],
              )}
            >
              {p.estado === "feito" ? "✓" : i + 1}
            </span>
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <div className={cn(p.estado === "atual" ? "font-forte" : "font-medio")}>{p.rotulo}</div>
              {p.detalhe != null && p.detalhe !== "" && (
                <div className={cn("text-texto-apoio", compacto ? "text-micro" : "text-apoio")}>{p.detalhe}</div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
  if (!titulo) return lista;
  return (
    <div className={cn("flex flex-col", compacto ? "gap-1.5" : "gap-2.5", className)}>
      <h4 className={cn("m-0 font-forte", compacto ? "text-apoio" : "text-enfase")}>{titulo}</h4>
      {lista}
    </div>
  );
}
