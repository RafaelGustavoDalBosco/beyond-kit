import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

const TOM_DO_SELO = {
  neutro: "",
  ok: "db-badge--ok",
  atencao: "db-badge--warn",
  /** Só para falha e para o que foi apagado ou estornado. */
  erro: "db-badge--danger",
  info: "db-badge--info",
  acao: "db-badge--brand",
  ouro: "db-badge--accent",
  contorno: "db-badge--outline",
} as const;

export type TomDoSelo = keyof typeof TOM_DO_SELO;

export type SeloProps = ComponentProps<"span"> & {
  tom?: TomDoSelo;
  /** O sinal que acompanha a palavra: ○ ◔ ◑ ● → ? ! ✕ (ou um `Ponto`). */
  sinal?: ReactNode;
  /** Texto riscado: o que foi cancelado. */
  riscado?: boolean;
};

/** O estado de um item: sinal + palavra, nunca só a cor. */
export function Selo({ tom = "neutro", sinal, riscado, className, children, ...resto }: SeloProps) {
  return (
    <span className={cn("db-badge", TOM_DO_SELO[tom], riscado && "db-badge--strike", className)} {...resto}>
      {typeof sinal === "string" ? <i aria-hidden>{sinal}</i> : sinal}
      {children}
    </span>
  );
}

/** Um código curto em mono: ambiente, versão, chave do ticket. */
export function Etiqueta({ className, ...resto }: ComponentProps<"span">) {
  return <span className={cn("db-tag", className)} {...resto} />;
}

const TOM_DO_CONTADOR = { neutro: "", atencao: "db-count--warn", acao: "db-count--brand" } as const;

export type TomDoContador = keyof typeof TOM_DO_CONTADOR;

export type ContadorProps = ComponentProps<"span"> & { tom?: TomDoContador };

/** A quantidade ao lado de um título, de uma aba ou de uma linha. */
export function Contador({ tom = "neutro", className, ...resto }: ContadorProps) {
  return <span className={cn("db-count", TOM_DO_CONTADOR[tom], className)} {...resto} />;
}

const TOM_DO_PONTO = { neutro: "", ok: "db-dot--ok", atencao: "db-dot--warn", erro: "db-dot--danger", info: "db-dot--info" } as const;

export type TomDoPonto = keyof typeof TOM_DO_PONTO;

export type PontoProps = ComponentProps<"span"> & {
  tom?: TomDoPonto;
  /** Pulsa: algo está rodando agora. */
  pulsa?: boolean;
};

/** O ponto de estado. Sempre ao lado de uma palavra; sozinho, leva `aria-label`. */
export function Ponto({ tom = "neutro", pulsa, className, ...resto }: PontoProps) {
  const sozinho = resto["aria-label"] !== undefined;
  return <span role={sozinho ? "img" : undefined} aria-hidden={sozinho ? undefined : true} className={cn("db-dot", TOM_DO_PONTO[tom], pulsa && "db-dot--pulse", className)} {...resto} />;
}

const NIVEL = {
  baixa: { classe: "", sinal: "▽", palavra: "Baixa" },
  media: { classe: "", sinal: "■", palavra: "Média" },
  alta: { classe: "db-prio--alta", sinal: "▲", palavra: "Alta" },
  urgente: { classe: "db-prio--urgente", sinal: "▲▲", palavra: "Urgente" },
} as const;

export type NivelDePrioridade = keyof typeof NIVEL;

export type PrioridadeProps = ComponentProps<"span"> & { nivel: NivelDePrioridade };

/** A prioridade com o sinal e a palavra dela; `children` troca a palavra. */
export function Prioridade({ nivel, className, children, ...resto }: PrioridadeProps) {
  const { classe, sinal, palavra } = NIVEL[nivel];
  return (
    <span className={cn("db-prio", classe, className)} {...resto}>
      <span aria-hidden>{sinal}</span>
      {children ?? palavra}
    </span>
  );
}
