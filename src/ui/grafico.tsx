import type { ReactNode } from "react";

import { cn } from "../lib/cn";

/** Uma barra do gráfico: o mês fechado, o mês de referência ou uma projeção. */
export type BarraDoGrafico = {
  rotulo: string;
  valor: number;
  /** O texto inteiro da dica, quando o rótulo curto do eixo ("05") não basta ("maio de 2026: 12 pedidos"); sem ele, a
   * dica é o rótulo e o valor formatado (KIT-23). */
  dica?: string;
  /** O mês de referência: na tinta clara, com o valor escrito em cima. */
  referencia?: boolean;
  /** A barra é uma projeção: o `valor` é o provável, dentro da faixa de `minimo` a `maximo`. */
  projecao?: { minimo: number; maximo: number };
};

// As linhas da grade, em % da altura do desenho.
const GRADE = [25, 50, 75, 100];

// O trilho da barra, no meio da coluna: 28px, ou menos quando a coluna aperta.
const TRILHO = "absolute inset-y-0 left-1/2 w-7 max-w-[70%] -translate-x-1/2";

/** O gráfico de barras, sem biblioteca, sobre os tokens: nenhuma barra é azul (azul é interação), a barra é tinta das
 * séries: os meses fechados na `serie-4`, o de `referencia` na `serie-1` com o valor em cima e a `projecao` como a
 * estimativa: o contorno pontilhado, a faixa de `minimo` a `maximo` no preenchimento e o traço do valor provável.
 * Uma linha vertical pontilhada separa a primeira projeção dos fechados, com o `rotuloDaProjecao` ao lado. `formatar`
 * escreve o valor (em cima da referência e na dica de cada barra); `altura` é a do gráfico inteiro, em px. */
export function GraficoDeBarras({
  barras,
  formatar = (valor) => valor.toLocaleString("pt-BR"),
  altura = 230,
  rotuloDaProjecao,
  className,
  "aria-label": rotulo,
}: {
  barras: BarraDoGrafico[];
  formatar?: (valor: number) => string;
  altura?: number;
  rotuloDaProjecao?: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  // A folga de 8% no alto deixa o valor escrito caber sobre a barra mais alta; tudo zerado não divide por zero.
  const teto = Math.max(0, ...barras.flatMap((b) => [b.valor, b.projecao?.maximo ?? 0])) * 1.08 || 1;
  const parte = (valor: number) => `${(valor / teto) * 100}%`;
  const primeiraProjecao = barras.findIndex((b) => b.projecao);
  return (
    <div role="img" aria-label={rotulo} className={cn("relative flex", className)} style={{ height: altura }}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[22px] bottom-6">
        {GRADE.map((linha) => (
          <div key={linha} className="absolute inset-x-0 border-t border-borda-suave" style={{ bottom: `${linha}%` }} />
        ))}
      </div>
      {barras.map((b, i) => (
        <div
          key={i}
          title={
            b.dica ??
            (b.projecao
              ? `${b.rotulo}: ≈ ${formatar(b.valor)} (${formatar(b.projecao.minimo)} – ${formatar(b.projecao.maximo)})`
              : `${b.rotulo}: ${formatar(b.valor)}`)
          }
          className="relative flex min-w-0 flex-1 flex-col"
        >
          {i === primeiraProjecao && (
            <>
              <div className="absolute top-3 bottom-6 left-0 border-l border-dotted border-texto-fraco" />
              {rotuloDaProjecao && (
                <div className="absolute top-[9px] left-2 text-micro leading-none whitespace-nowrap text-texto-apoio italic">
                  {rotuloDaProjecao}
                </div>
              )}
            </>
          )}
          <div className="relative mt-[22px] min-h-0 flex-1">
            <div className={TRILHO}>
              {b.projecao ? (
                <>
                  <div
                    className="absolute inset-x-0 rounded-t-p bg-preenchimento"
                    style={{ bottom: parte(b.projecao.minimo), height: parte(b.projecao.maximo - b.projecao.minimo) }}
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 rounded-t-p border border-b-0 border-dotted border-texto-fraco"
                    style={{ height: parte(b.valor) }}
                  />
                  <div className="absolute inset-x-1 h-px translate-y-1/2 bg-texto-apoio" style={{ bottom: parte(b.valor) }} />
                </>
              ) : (
                <div
                  className={cn("absolute inset-x-0 bottom-0 rounded-t-p", b.referencia ? "bg-serie-1" : "bg-serie-4")}
                  style={{ height: parte(b.valor) }}
                />
              )}
            </div>
            {b.referencia && (
              <div
                className="numero absolute left-1/2 -translate-x-1/2 pb-1 text-apoio leading-none font-forte whitespace-nowrap text-texto"
                style={{ bottom: parte(b.valor) }}
              >
                {formatar(b.valor)}
              </div>
            )}
          </div>
          <div className={cn("h-6 truncate pt-2 text-center text-micro leading-4", b.referencia ? "font-medio text-texto" : "text-texto-apoio")}>
            {b.rotulo}
          </div>
        </div>
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-6 border-t border-borda-forte" />
    </div>
  );
}

// O quadradinho de cada tipo de barra, na legenda.
const AMOSTRA = {
  fechado: "bg-serie-4",
  referencia: "bg-serie-1",
  projecao: "border border-dotted border-texto-fraco bg-preenchimento",
} as const;

/** A legenda do `GraficoDeBarras` (vai na `acao` da `CabecaDoBloco`): o quadradinho de cada tipo de barra e o rótulo,
 * que vem do app. */
export function LegendaDoGrafico({
  itens,
  className,
}: {
  itens: { tipo: keyof typeof AMOSTRA; rotulo: ReactNode }[];
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-1 text-micro text-texto-apoio", className)}>
      {itens.map((item) => (
        <span key={item.tipo} className={cn("inline-flex items-center gap-1.5", item.tipo === "projecao" && "italic")}>
          <span aria-hidden className={cn("size-2.5 rounded-p", AMOSTRA[item.tipo])} />
          {item.rotulo}
        </span>
      ))}
    </div>
  );
}
