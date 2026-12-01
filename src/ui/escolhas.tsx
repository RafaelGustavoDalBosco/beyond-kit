"use client";

import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";
import { Botao } from "./botao";
import { useControle, useGrupo } from "./campo";

// As escolhas que não cabem no campo: as pílulas (várias de uma vez), o − número + e o deslizante. Dentro de um
// `Rotulado`, cada uma leva o nome do rótulo, como os outros controles do kit.

// A pílula: marcada, o azul cheio (a seleção); desmarcada, o preenchimento com o texto secundário.
const PILULA =
  "inline-flex h-8 cursor-pointer items-center whitespace-nowrap rounded-pilula px-3.5 text-base font-forte transition-colors duration-(--dur-1) ease-(--curva) disabled:cursor-default disabled:opacity-40";
const PILULA_MARCADA = "bg-acao text-acao-sobre";
const PILULA_DESMARCADA = "bg-preenchimento text-texto-secundario hover:bg-preenchimento-forte";

/** A escolha múltipla em pílulas (os dias da semana, as categorias de uma regra): `opcoes` em pares valor e rótulo,
 * os `valores` marcados e o `aoMudar` com a lista nova. Cada pílula é um botão com `aria-pressed`. */
export function EscolhaEmPilulas<V extends string = string>({
  opcoes,
  valores,
  aoMudar,
  id,
  disabled,
  className,
  "aria-label": rotulo,
}: {
  opcoes: ReadonlyArray<readonly [V, ReactNode]>;
  valores: readonly V[];
  aoMudar: (valores: V[]) => void;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <div role="group" {...useGrupo(id)} aria-label={rotulo} className={cn("flex flex-wrap gap-2", className)}>
      {opcoes.map(([v, r]) => {
        const marcada = valores.includes(v);
        return (
          <button
            key={v}
            type="button"
            aria-pressed={marcada}
            disabled={disabled}
            className={cn(PILULA, marcada ? PILULA_MARCADA : PILULA_DESMARCADA)}
            onClick={() => aoMudar(marcada ? valores.filter((x) => x !== v) : [...valores, v])}
          >
            {r}
          </button>
        );
      })}
    </div>
  );
}

/** As casas decimais do passo (0,1 dá 1): a soma sai arredondada nelas, sem o 0,30000000000000004. */
const casasDoPasso = (passo: number) => String(passo).split(".")[1]?.length ?? 0;

/** A quantidade: o − e o + nas pontas e o número no meio, no contorno de pílula. O − para no `minimo` e o + no
 * `maximo` (desabilitados ali); `passo` pode ser fracionado (0,1 para o quilo) e `formatar` escreve o número (com a
 * unidade). O leitor de tela lê o número a cada troca. */
export function SeletorDeQuantidade({
  valor,
  aoMudar,
  minimo = 0,
  maximo,
  passo = 1,
  formatar = String,
  id,
  disabled,
  className,
  "aria-label": rotulo,
  rotuloDiminuir = "Diminuir",
  rotuloAumentar = "Aumentar",
}: {
  valor: number;
  aoMudar: (valor: number) => void;
  minimo?: number;
  maximo?: number;
  passo?: number;
  formatar?: (valor: number) => ReactNode;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  /** O nome do botão − para o leitor de tela. */
  rotuloDiminuir?: string;
  /** O nome do botão + para o leitor de tela. */
  rotuloAumentar?: string;
}) {
  const casas = casasDoPasso(passo);
  const somar = (delta: number) => Number((valor + delta).toFixed(casas));
  return (
    <div
      role="group"
      {...useGrupo(id)}
      aria-label={rotulo}
      className={cn("inline-flex items-center gap-1 self-start rounded-pilula bg-campo p-0.5 shadow-[inset_0_0_0_1px_var(--borda)]", className)}
    >
      <Botao
        tipo="fantasma"
        tamanho="icone-sm"
        aria-label={rotuloDiminuir}
        disabled={disabled || somar(-passo) < minimo}
        onClick={() => aoMudar(somar(-passo))}
      >
        <Minus />
      </Botao>
      <span aria-live="polite" aria-atomic className="numero min-w-12 text-center text-base font-forte text-texto">
        {formatar(valor)}
      </span>
      <Botao
        tipo="fantasma"
        tamanho="icone-sm"
        aria-label={rotuloAumentar}
        disabled={disabled || (maximo !== undefined && somar(passo) > maximo)}
        onClick={() => aoMudar(somar(passo))}
      >
        <Plus />
      </Botao>
    </div>
  );
}

/** O deslizante (o `range` nativo, o trilho preenchido na cor de ação; no escuro, o do tema): o valor escrito ao lado
 * por `formatar`, que o leitor de tela também lê. Com `rotulo`, o rótulo à esquerda e o valor à direita, em cima do
 * trilho; dentro de um `Rotulado` (sem `rotulo`), o trilho e o valor na mesma linha. */
export function Deslizante({
  valor,
  aoMudar,
  minimo,
  maximo,
  passo = 1,
  formatar = String,
  rotulo,
  id,
  disabled,
  className,
  "aria-label": rotuloAcessivel,
}: {
  valor: number;
  aoMudar: (valor: number) => void;
  minimo: number;
  maximo: number;
  passo?: number;
  formatar?: (valor: number) => string;
  /** O rótulo próprio, fora do `Rotulado` (o simulador). */
  rotulo?: ReactNode;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) {
  const controle = useControle(id);
  const escrito = formatar(valor);
  const trilho = (
    <input
      {...controle}
      type="range"
      min={minimo}
      max={maximo}
      step={passo}
      value={valor}
      onChange={(e) => aoMudar(Number(e.target.value))}
      disabled={disabled}
      aria-label={rotuloAcessivel}
      aria-valuetext={escrito}
      className="h-6 w-full min-w-0 cursor-pointer accent-acao disabled:cursor-default disabled:opacity-40"
    />
  );
  // O valor escrito só se vê: o leitor de tela já o ouve pelo `aria-valuetext`.
  const valorAoLado = (
    <span aria-hidden className="numero shrink-0 text-base font-forte text-texto">
      {escrito}
    </span>
  );
  if (rotulo)
    return (
      <label className={cn("flex min-w-0 flex-col gap-2", className)}>
        <span className="flex items-baseline justify-between gap-4">
          <span className="text-base text-texto-secundario">{rotulo}</span>
          {valorAoLado}
        </span>
        {trilho}
      </label>
    );
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      {trilho}
      {valorAoLado}
    </div>
  );
}
