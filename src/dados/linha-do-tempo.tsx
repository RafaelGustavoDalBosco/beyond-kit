import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

/** O histórico de um item, do mais novo para o mais antigo. Dentro vão os `Marco`. */
export function LinhaDoTempo({ className, ...resto }: ComponentProps<"ol">) {
  return <ol className={cn("db-timeline", className)} {...resto} />;
}

const ESTADO = {
  feito: { classe: "is-done", lido: "Feito: " },
  atual: { classe: "is-now", lido: "Agora: " },
  "a-fazer": { classe: "", lido: "A fazer: " },
} as const;

export type EstadoDoMarco = keyof typeof ESTADO;

export type MarcoProps = Omit<ComponentProps<"li">, "title"> & {
  estado?: EstadoDoMarco;
  titulo: ReactNode;
  /** A data ou a hora, já escrita ("05/12 · 19:41"). */
  quando?: ReactNode;
};

/** Um ponto da linha do tempo. Os `children` são o detalhe embaixo do título. */
export function Marco({ estado = "feito", titulo, quando, className, children, ...resto }: MarcoProps) {
  const { classe, lido } = ESTADO[estado];
  return (
    <li className={cn(classe, className)} aria-current={estado === "atual" ? "step" : undefined} {...resto}>
      <span className="sr-only">{lido}</span>
      {estado === "a-fazer" ? <span className="db-faint">{titulo}</span> : <b>{titulo}</b>}
      {children !== undefined && <div className="db-muted">{children}</div>}
      {quando !== undefined && <time>{quando}</time>}
    </li>
  );
}

export type EtapasProps = Omit<ComponentProps<"ol">, "children"> & {
  /** Os nomes das etapas, na ordem. */
  itens: ReactNode[];
  /** A posição da etapa atual, a partir de 0; as anteriores saem como feitas. */
  atual: number;
};

/** As etapas de um fluxo: feitas com ✓, a atual em destaque, as próximas numeradas. */
export function Etapas({ itens, atual, className, ...resto }: EtapasProps) {
  return (
    <ol className={cn("db-steps", className)} {...resto}>
      {itens.map((item, i) => (
        <li key={i} className={i < atual ? "is-done" : i === atual ? "is-now" : undefined} aria-current={i === atual ? "step" : undefined}>
          <i aria-hidden>{i < atual ? "✓" : i + 1}</i>
          {i < atual && <span className="sr-only">Feita: </span>}
          {item}
        </li>
      ))}
    </ol>
  );
}
