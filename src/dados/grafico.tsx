import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type ItemDoGrafico = {
  rotulo: string;
  valor: number;
  /** O valor como aparece escrito ("18,4", "R$ 980,00"); sem ele, o número em pt-BR. */
  texto?: ReactNode;
  /** Só nas `BarrasHorizontais`: a cor da barra, quando ela é dado do app (a cor do projeto). */
  cor?: string;
};

function maiorValor(itens: ItemDoGrafico[]) {
  return Math.max(0, ...itens.map((item) => item.valor));
}

function escrito(item: ItemDoGrafico, formatar?: (valor: number) => string) {
  return item.texto ?? (formatar ? formatar(item.valor) : item.valor.toLocaleString("pt-BR"));
}

export type BarrasProps = Omit<ComponentProps<"div">, "children"> & {
  itens: ItemDoGrafico[];
  /** A posição (a partir de 0) da barra em destaque: o mês atual, o maior. */
  destaque?: number;
  /** Escreve o valor em cima de cada barra (o item com `texto` fica com o dele). */
  formatar?: (valor: number) => string;
};

/** Barras verticais: o valor em cima, o rótulo embaixo, uma em destaque. */
export function Barras({ itens, destaque, formatar, className, ...resto }: BarrasProps) {
  const maior = maiorValor(itens);
  return (
    <div className={cn("db-bars", className)} {...resto}>
      {itens.map((item, i) => (
        <div key={i} className={i === destaque ? "is-on" : undefined}>
          <b>{escrito(item, formatar)}</b>
          {/* A altura desconta o valor e o rótulo, para as barras altas não se achatarem. */}
          <i style={{ height: `calc((100% - var(--db-bars-folga)) * ${maior > 0 ? item.valor / maior : 0})` }} />
          <span>{item.rotulo}</span>
        </div>
      ))}
    </div>
  );
}

export type BarrasHorizontaisProps = Omit<ComponentProps<"div">, "children"> & {
  itens: ItemDoGrafico[];
  /** O valor que enche a barra; sem ele, o maior da lista. */
  maximo?: number;
};

/** Barras horizontais para comparar: rótulo, barra e valor em cada linha. */
export function BarrasHorizontais({ itens, maximo, className, ...resto }: BarrasHorizontaisProps) {
  const maior = maximo ?? maiorValor(itens);
  return (
    <div className={cn("db-stack", className)} {...resto}>
      {itens.map((item, i) => (
        <div key={i} className="db-hbar">
          <span>{item.rotulo}</span>
          <div className="db-progress" aria-hidden>
            <i style={{ width: `${maior > 0 ? Math.min(100, (item.valor / maior) * 100) : 0}%`, background: item.cor }} />
          </div>
          <b>{escrito(item)}</b>
        </div>
      ))}
    </div>
  );
}
