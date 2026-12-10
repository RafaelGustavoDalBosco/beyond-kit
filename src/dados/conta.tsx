import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type ContaEmLinhasProps = ComponentProps<"dl"> & {
  /** Um fio entre as linhas (o extrato de taxas); sem ela, as linhas seguidas e só o fio do total. */
  divididas?: boolean;
};

/** Uma conta de valores, linha a linha: o que é à esquerda, o valor alinhado à direita, e a `LinhaDaConta total` que fecha
 * a conta. Os filhos são as `LinhaDaConta`. A peça não soma: cada valor vem pronto do app. */
export function ContaEmLinhas({ divididas, className, ...resto }: ContaEmLinhasProps) {
  return <dl className={cn("db-conta", divididas && "db-conta--divididas", className)} {...resto} />;
}

export type LinhaDaContaProps = Omit<ComponentProps<"div">, "children"> & {
  rotulo: ReactNode;
  /** A linha pequena embaixo do rótulo: de onde vem o valor. */
  apoio?: ReactNode;
  /** O valor já formatado ("R$ 1.234,56"). */
  valor: ReactNode;
  /** A linha que fecha a conta: o fio em cima, o rótulo forte e o valor maior. */
  total?: boolean;
  /** O valor sai da conta: o "−" vai escrito antes dele. */
  negativo?: boolean;
};

/** Uma linha da `ContaEmLinhas`. */
export function LinhaDaConta({ rotulo, apoio, valor, total, negativo, className, ...resto }: LinhaDaContaProps) {
  return (
    <div className={cn("db-conta__linha", total && "db-conta__linha--total", className)} {...resto}>
      <dt className="db-conta__rotulo">
        {rotulo}
        {apoio !== undefined && <span className="db-conta__apoio db-small">{apoio}</span>}
      </dt>
      <dd className="db-conta__valor">
        {negativo && (
          <>
            <span aria-hidden>− </span>
            <span className="sr-only">menos </span>
          </>
        )}
        {valor}
      </dd>
    </div>
  );
}
