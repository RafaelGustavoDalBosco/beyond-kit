"use client";

import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";

import { Caixa } from "./campo";
import type { TomDoEmblema } from "./emblema";

// A cor do valor quando ele carrega o significado (o imposto que cai, o que pede olho). Nenhum valor é azul: o `acao`
// fica na cor do texto.
const COR_DO_VALOR: Record<TomDoEmblema, string> = {
  neutro: "text-texto-secundario",
  acao: "text-texto",
  positivo: "text-positivo",
  destaque: "text-destaque",
  atencao: "text-atencao",
  erro: "text-erro",
  andamento: "text-estado-andamento",
};

// As larguras de fábrica, em px: as linhas de uma lista só alinham com as colunas da direita de largura fixa.
const LARGURA_DO_MARCADOR = 28;
const LARGURA_DA_COLUNA = 120;
const LARGURA_DO_VALOR = 118;
const LARGURA_DO_SELO = 118;

/** As linhas de uma lista dentro de um `Bloco` (a lista agrupada): separadas pelo fio suave, que começa no recuo do
 * texto, com o fio no alto quando vêm depois do título ou das abas. */
export function ListaDeLinhas({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("flex flex-col border-t border-borda-suave first:border-t-0", className)}>{children}</div>;
}

/** As props da `LinhaDeLista`. */
export type PropsDaLinhaDeLista = {
  /** O marcador pequeno e neutro à esquerda: o ícone da operação (saída, entrada), a `sigla` (ICMS, ST, PIS, NCM) ou a
   * `imagem`. */
  icone?: LucideIcon;
  sigla?: ReactNode;
  /** O endereço da imagem (o logo da loja, do cliente) no quadrado do marcador, no lugar do ícone e da sigla; inteira,
   * sem cortar, sobre a superfície. Sem ela (o logo que não veio), vale o `icone` ou a `sigla`. */
  imagem?: string;
  titulo: ReactNode;
  /** A linha de apoio, embaixo do título. */
  apoio?: ReactNode;
  /** As colunas curtas (a data, o CFOP, o efeito), na ordem; somem no celular. */
  colunas?: ReactNode[];
  /** O valor à direita, tabular; `tomDoValor` o pinta pelo significado. */
  valor?: ReactNode;
  tomDoValor?: TomDoEmblema;
  /** O `Selo` no fim da linha. `null` guarda o lugar dele (a linha sem selo numa lista que tem). */
  selo?: ReactNode;
  /** As larguras, em px, das colunas da direita, quando as de fábrica não servem; as linhas de uma lista levam as mesmas. */
  larguras?: { colunas?: number[]; valor?: number; selo?: number };
  /** A linha aberta no painel ou no detalhe: azul claro, com o fio azul à esquerda. */
  escolhida?: boolean;
  aoAbrir?: () => void;
  href?: string;
  /** O filho único e vazio (o `Link` do roteador) vira a linha. */
  asChild?: boolean;
  children?: ReactNode;
  /** A caixa de seleção à esquerda (o lote): aparece com `aoSelecionar`. */
  selecionada?: boolean;
  aoSelecionar?: (marcada: boolean) => void;
  rotuloDaSelecao?: string;
  className?: string;
};

/**
 * A linha de uma lista agrupada (a `.grupo-linha`): o marcador neutro da sigla ou da operação, o título
 * (`.linha-titulo`) com a linha de apoio (`.linha-sub`), as colunas curtas, o valor tabular à direita e o selo; o fio
 * de cima começa no recuo. Abre por `aoAbrir`, `href` ou `asChild`; sem nenhum, é só leitura. No celular as colunas
 * curtas somem e o valor e o selo se empilham à direita.
 */
export function LinhaDeLista({
  icone: Icone,
  sigla,
  imagem,
  titulo,
  apoio,
  colunas = [],
  valor,
  tomDoValor,
  selo,
  larguras,
  escolhida,
  aoAbrir,
  href,
  asChild,
  children,
  selecionada,
  aoSelecionar,
  rotuloDaSelecao = "Selecionar",
  className,
}: PropsDaLinhaDeLista) {
  const comMarcador = !!imagem || !!Icone || sigla != null;
  const comValor = valor !== undefined;
  const comSelo = selo !== undefined;
  const empilha = comValor && comSelo;
  const clicavel = !!asChild || !!href || !!aoAbrir;

  const grade = [
    comMarcador && `${LARGURA_DO_MARCADOR}px`,
    "minmax(0,1fr)",
    ...colunas.map((_, i) => `${larguras?.colunas?.[i] ?? LARGURA_DA_COLUNA}px`),
    comValor && `${larguras?.valor ?? LARGURA_DO_VALOR}px`,
    comSelo && `${larguras?.selo ?? LARGURA_DO_SELO}px`,
  ]
    .filter(Boolean)
    .join(" ");

  const comum = {
    onClick: aoAbrir,
    "aria-current": escolhida || undefined,
    style: { "--grade-da-linha": grade } as CSSProperties,
    className: cn(
      // o foco do teclado é o contorno azul por dentro: a lista corta o que passa da borda
      "grid min-h-[52px] min-w-0 flex-1 grid-cols-(--grade-da-linha) items-center gap-3 self-stretch py-2.5 pr-[18px] text-left text-base text-texto no-underline hover:no-underline focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--acao-viva)] celular:gap-x-3 celular:gap-y-1 celular:pr-3.5",
      comMarcador ? "celular:grid-cols-[28px_minmax(0,1fr)_auto]" : "celular:grid-cols-[minmax(0,1fr)_auto]",
      aoSelecionar ? "pl-3" : "pl-[18px] celular:pl-3.5",
      clicavel && "cursor-pointer",
    ),
  };

  const miolo = (
    <>
      {comMarcador && (
        <span
          aria-hidden
          className={cn(
            "inline-grid size-7 place-items-center rounded-p text-micro font-forte text-texto-apoio [&_svg]:size-3.5",
            // o logo vai inteiro sobre a superfície, com o fio suave por cima marcando o quadrado
            imagem ? "overflow-hidden bg-ficha outline -outline-offset-1 outline-borda-suave" : "bg-mesa",
            empilha && "celular:row-span-2",
          )}
        >
          {imagem ? <img src={imagem} alt="" className="size-full object-contain" /> : Icone ? <Icone /> : sigla}
        </span>
      )}
      <span className={cn("min-w-0", empilha && "celular:row-span-2")}>
        <span className="linha-titulo block truncate">{titulo}</span>
        {apoio != null && <span className="linha-sub block truncate">{apoio}</span>}
      </span>
      {colunas.map((coluna, i) => (
        <span key={i} className="truncate text-texto-secundario celular:hidden">
          {coluna}
        </span>
      ))}
      {comValor && (
        <span
          className={cn(
            "numero text-right font-forte whitespace-nowrap celular:col-start-[-2] celular:row-start-1",
            tomDoValor ? COR_DO_VALOR[tomDoValor] : "text-texto",
          )}
        >
          {valor}
        </span>
      )}
      {comSelo && (
        <span
          className={cn(
            "flex min-w-0 celular:col-start-[-2] celular:justify-self-end",
            empilha ? "celular:row-start-2" : "celular:row-start-1",
          )}
        >
          {selo}
        </span>
      )}
    </>
  );

  const linha = asChild ? (
    <Slot.Root {...comum}>
      <Slot.Slottable>{children}</Slot.Slottable>
      {miolo}
    </Slot.Root>
  ) : href ? (
    <a href={href} {...comum}>
      {miolo}
    </a>
  ) : aoAbrir ? (
    <button type="button" {...comum}>
      {miolo}
    </button>
  ) : (
    <div {...comum}>{miolo}</div>
  );

  return (
    <div
      className={cn(
        // o fio de cima, da segunda linha em diante, começa no recuo do texto (o da lista agrupada)
        "relative flex items-center transition-colors duration-(--dur-1) not-first:before:absolute not-first:before:top-0 not-first:before:right-0 not-first:before:left-[18px] not-first:before:h-px not-first:before:bg-borda-suave celular:not-first:before:left-3.5",
        // a escolhida ganha da marcada: é ela que está aberta
        escolhida ? "bg-acao-100" : selecionada ? "bg-acao-100/50" : clicavel && "hover:bg-hover active:bg-preenchimento",
        className,
      )}
    >
      {aoSelecionar && (
        <span className="flex shrink-0 pl-[18px] celular:pl-3.5">
          <Caixa checked={!!selecionada} onChange={(e) => aoSelecionar(e.target.checked)} aria-label={rotuloDaSelecao} />
        </span>
      )}
      {linha}
    </div>
  );
}
