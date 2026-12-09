import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";

const COLUNAS = { 1: "db-formgrid--1", 2: "", 3: "db-formgrid--3", 4: "db-formgrid--4" } as const;

export type GradeDeFormularioProps = ComponentProps<"div"> & {
  /** No celular é sempre uma coluna; a de 4 cai para 2 abaixo de 1024px. */
  colunas?: keyof typeof COLUNAS;
};

/** A grade dos campos, em 2 colunas (ou 1, 3, 4). O `Campo` com `largo` ocupa a linha toda. */
export function GradeDeFormulario({ colunas = 2, className, ...resto }: GradeDeFormularioProps) {
  return <div className={cn("db-formgrid", COLUNAS[colunas], className)} {...resto} />;
}

export type SecaoDeFormularioProps = ComponentProps<"div"> & {
  rotulo: ReactNode;
};

/** Um bloco do formulário com rótulo; depois de outro bloco, um fio separa os dois. */
export function SecaoDeFormulario({ rotulo, className, children, ...resto }: SecaoDeFormularioProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn("db-formsec", className)} {...resto}>
      <span id={id} className="db-label">{rotulo}</span>
      {children}
    </div>
  );
}

export type BarraDeSalvarProps = Omit<ComponentProps<"div">, "children"> & {
  /** Quantas alterações esperam o salvar. */
  alteracoes: number;
  aoSalvar?: () => void;
  aoDescartar?: () => void;
  /** Enquanto salva. */
  carregando?: boolean;
};

/** A barra que aparece quando há alteração por salvar. */
export function BarraDeSalvar({ alteracoes, aoSalvar, aoDescartar, carregando, className, ...resto }: BarraDeSalvarProps) {
  return (
    <div role="region" aria-label="Alterações não salvas" className={cn("db-savebar", className)} {...resto}>
      {/* <i> e não <span>: a barra estica todo span filho. */}
      <i className="db-dot db-dot--warn" aria-hidden />
      <span>{alteracoes === 1 ? "1 alteração não salva" : `${alteracoes} alterações não salvas`}</span>
      <Botao tipo="fantasma" tamanho="p" disabled={carregando} onClick={aoDescartar}>Descartar</Botao>
      <Botao tipo="primario" tamanho="p" carregando={carregando} onClick={aoSalvar}>Salvar</Botao>
    </div>
  );
}
