import { TrendingDown, TrendingUp } from "lucide-react";
import { Children, Fragment, isValidElement, useId } from "react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";

const TOM_DO_NUMERO = { ok: "db-stat--ok", atencao: "db-stat--warn", erro: "db-stat--danger", acao: "db-stat--acao", apagado: "db-stat--apagado" } as const;

export type TomDoNumero = keyof typeof TOM_DO_NUMERO;

export type NumeroProps = ComponentProps<"div"> & {
  rotulo: ReactNode;
  /** O ícone antes do rótulo. */
  icone?: ReactNode;
  valor: ReactNode;
  /** A unidade pequena antes do valor ("R$"). */
  unidade?: ReactNode;
  /** A linha embaixo: o complemento do número. */
  pe?: ReactNode;
  /** Sozinho, fora da faixa: vira um cartão. */
  cartao?: boolean;
  /** Pinta o valor. Vai sempre junto de texto ou sinal no `pe`: a cor sozinha não diz nada. `apagado` é o número que
   * não conta (fora do prazo, prescrito). */
  tom?: TomDoNumero;
  /** Com ele, o número inteiro vira botão (abre a lista por trás do número). */
  aoAbrir?: () => void;
  /** Com `aoAbrir`, o número que filtra a lista: marcado quando o recorte dele é o da lista (`aria-pressed`). */
  escolhido?: boolean;
  /** O valor é estimado: o "≈" e a `unidade` entram juntos no valor, sob o sublinhado pontilhado. */
  estimativa?: boolean;
};

/** Um número com o rótulo dele. `children` entra depois do pé (um `Progresso`, por exemplo). */
export function Numero({ rotulo, icone, valor, unidade, pe, cartao, tom, aoAbrir, escolhido, estimativa, className, children, ...resto }: NumeroProps) {
  const id = useId();
  const conteudo = estimativa ? (
    <span className="db-stat__estimativa">
      <small>
        <span aria-hidden>≈ </span>
        <span className="sr-only">cerca de </span>
        {unidade}
      </small>
      {valor}
    </span>
  ) : (
    <>
      {unidade !== undefined && <small>{unidade}</small>}
      {valor}
    </>
  );
  return (
    <div className={cn(cartao && "db-card", "db-stat", tom && TOM_DO_NUMERO[tom], aoAbrir && "db-stat--abre", aoAbrir && escolhido && "db-stat--escolhido", className)} {...resto}>
      <div id={`${id}-rotulo`} className="db-stat__label db-label">
        {icone}
        {rotulo}
      </div>
      {aoAbrir ? (
        // O botão é o valor, e a área de clique dele cobre o número inteiro (pelo CSS).
        <button type="button" id={`${id}-valor`} aria-labelledby={`${id}-rotulo ${id}-valor`} className="db-stat__value db-stat__abrir" aria-pressed={escolhido} onClick={aoAbrir}>
          {conteudo}
        </button>
      ) : (
        <div className="db-stat__value">{conteudo}</div>
      )}
      {pe !== undefined && <div className="db-stat__foot">{pe}</div>}
      {children}
    </div>
  );
}

const COLUNAS_DA_FAIXA = { 1: "db-statgrid--1", 2: "db-statgrid--2", 3: "db-statgrid--3", 4: "", 5: "db-statgrid--5" } as const;

export type FaixaDeNumerosProps = ComponentProps<"div"> & {
  /** Quantos por linha na tela larga (4 sem ela). No celular são sempre dois; com um número só, ele ocupa o cartão inteiro. */
  colunas?: keyof typeof COLUNAS_DA_FAIXA;
};

/** Os números lado a lado em um cartão só; no celular, dois por linha. Com um número só, o cartão é dele inteiro. */
export function FaixaDeNumeros({ colunas = 4, className, children, ...resto }: FaixaDeNumerosProps) {
  // um fragmento conta como um filho só, mas pode trazer vários números: só o filho único que não é fragmento é "sozinho"
  const filhos = Children.toArray(children);
  const sozinho = filhos.length === 1 && !(isValidElement(filhos[0]) && filhos[0].type === Fragment);
  return (
    <div className={cn("db-card db-statgrid", COLUNAS_DA_FAIXA[sozinho ? 1 : colunas], className)} {...resto}>
      {children}
    </div>
  );
}

const TOM_DO_DESTAQUE = { ok: "db-destaque--ok", atencao: "db-destaque--warn", erro: "db-destaque--danger", acao: "db-destaque--acao", apagado: "db-destaque--apagado" } as const;

export type ValorEmDestaqueProps = ComponentProps<"div"> & {
  rotulo: ReactNode;
  valor: ReactNode;
  /** Pinta o valor. Vai sempre junto de texto no `apoio` ou no rótulo. */
  tom?: TomDoNumero;
  /** A linha embaixo do valor. */
  apoio?: ReactNode;
};

/** O número grande no alto do detalhe de um registro: o rótulo, o valor e uma linha de apoio. */
export function ValorEmDestaque({ rotulo, valor, tom, apoio, className, children, ...resto }: ValorEmDestaqueProps) {
  return (
    <div className={cn("db-destaque", tom && TOM_DO_DESTAQUE[tom], className)} {...resto}>
      <div className="db-label">{rotulo}</div>
      <div className="db-destaque__valor db-h1">{valor}</div>
      {apoio !== undefined && <div className="db-destaque__apoio db-small">{apoio}</div>}
      {children}
    </div>
  );
}

const TOM_DO_RESUMO = { ok: "db-resumo__item--ok", atencao: "db-resumo__item--warn", erro: "db-resumo__item--danger", acao: "db-resumo__item--acao", apagado: "db-resumo__item--apagado" } as const;

/** Um número do `ResumoDeNumeros`. */
export type NumeroDoResumo = {
  rotulo: ReactNode;
  valor: ReactNode;
  /** Pinta o valor. Vai sempre junto de texto no rótulo ou no `apoio`: a cor sozinha não diz nada. */
  tom?: TomDoNumero;
  /** A linha pequena embaixo do valor. */
  apoio?: ReactNode;
};

export type ResumoDeNumerosProps = Omit<ComponentProps<"div">, "children"> & {
  /** Os números pequenos, na ordem da grade. */
  itens: NumeroDoResumo[];
  /** O número que abre o resumo, grande, à esquerda (o `ValorEmDestaque`); a grade fica ao lado e desce quando não cabe. */
  principal?: NumeroDoResumo;
  /** Quantos números pequenos por linha na tela larga (3 sem ela). No celular são dois. */
  colunas?: 2 | 3 | 4;
};

/** Vários números pequenos no alto de uma ficha (o saldo e o que o compõe), sem cartão: o rótulo em cima do valor, em
 * grade, com o `principal` em destaque à esquerda. Os números não se somam pela peça: cada um vem pronto do app. */
export function ResumoDeNumeros({ itens, principal, colunas = 3, className, ...resto }: ResumoDeNumerosProps) {
  return (
    <div className={cn("db-resumo", className)} {...resto}>
      {principal && <ValorEmDestaque rotulo={principal.rotulo} valor={principal.valor} tom={principal.tom} apoio={principal.apoio} className="db-resumo__principal" />}
      <dl className="db-resumo__grade" style={{ "--colunas": colunas } as CSSProperties}>
        {itens.map((item, i) => (
          <div key={i} className={cn("db-resumo__item", item.tom && TOM_DO_RESUMO[item.tom])}>
            <dt className="db-label">{item.rotulo}</dt>
            <dd className="db-resumo__valor">{item.valor}</dd>
            {item.apoio !== undefined && <dd className="db-resumo__apoio db-small">{item.apoio}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}

const TOM_DA_TENDENCIA = { bom: "db-trend--up", ruim: "db-trend--down", neutro: "" } as const;

export type TendenciaProps = ComponentProps<"span"> & {
  direcao: "sobe" | "desce";
  /** Subir nem sempre é bom (fila, custo); sem `tom`, sobe é bom e desce é ruim. */
  tom?: keyof typeof TOM_DA_TENDENCIA;
};

/** A variação de um número: a seta e o quanto ("12,4%", "+4"). */
export function Tendencia({ direcao, tom, className, children, ...resto }: TendenciaProps) {
  const Seta = direcao === "sobe" ? TrendingUp : TrendingDown;
  return (
    <span className={cn("db-trend db-sm", TOM_DA_TENDENCIA[tom ?? (direcao === "sobe" ? "bom" : "ruim")], className)} {...resto}>
      <Seta aria-hidden />
      <span className="sr-only">{direcao === "sobe" ? "subiu " : "desceu "}</span>
      {children}
    </span>
  );
}

const TOM_DO_PROGRESSO = { acao: "", ok: "db-progress--ok", atencao: "db-progress--warn", neutro: "db-progress--neutro" } as const;

export type TomDoProgresso = keyof typeof TOM_DO_PROGRESSO;

export type ProgressoProps = Omit<ComponentProps<"div">, "children"> & {
  /** De 0 a 100. */
  valor?: number;
  /** `neutro` (na cor do texto) é a barra que só mostra um dado, sem ser ação nem estado. */
  tom?: TomDoProgresso;
  /** Sem valor para mostrar: a barra corre. */
  indeterminado?: boolean;
};

/** A barra de progresso. Leva `aria-label` dizendo do que é. */
export function Progresso({ valor = 0, tom = "acao", indeterminado, className, ...resto }: ProgressoProps) {
  const cheio = Math.min(100, Math.max(0, valor));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminado ? undefined : cheio}
      className={cn("db-progress", TOM_DO_PROGRESSO[tom], indeterminado && "db-progress--indet", className)}
      {...resto}
    >
      <i style={indeterminado ? undefined : { width: `${cheio}%` }} />
    </div>
  );
}

const TOM_DA_PARTE = { ok: "db-pstatus--ok", atencao: "db-pstatus--warn", info: "db-pstatus--info", acao: "db-pstatus--acao", erro: "db-pstatus--danger", neutro: "db-pstatus--neutro" } as const;

export type ParteDoProgresso = {
  /** O nome do status ("concluídas"); entra na legenda e no `aria-label` da barra. */
  rotulo: string;
  quantidade: number;
  /** A cor da parte na barra e do sinal na legenda; sem ele, a cor do texto apagado. */
  tom?: keyof typeof TOM_DA_PARTE;
  /** O sinal do status na legenda (○ ◔ ◑ ●): a cor nunca vai sozinha. */
  sinal?: ReactNode;
  /** `false`: a parte só conta no total e na legenda, e fica no trilho (a fazer, backlog). */
  naBarra?: boolean;
};

export type ProgressoPorStatusProps = Omit<ComponentProps<"div">, "children"> & {
  /** Na ordem da barra, da esquerda para a direita; a legenda segue a mesma ordem. */
  partes: ParteDoProgresso[];
  /** Sem ela, a soma das partes. */
  total?: number;
  /** `false` esconde a legenda (sinal e contagem de cada parte). */
  legenda?: boolean;
};

/** A barra de progresso dividida por status (concluída, revisão, em andamento sobre o trilho) e a legenda com sinal e
 * contagem. Parte sem quantidade não aparece. */
export function ProgressoPorStatus({ partes, total, legenda = true, className, ...resto }: ProgressoPorStatusProps) {
  const visiveis = partes.filter((p) => p.quantidade > 0);
  const soma = total ?? visiveis.reduce((t, p) => t + p.quantidade, 0);
  const resumo = visiveis.map((p) => `${p.quantidade} ${p.rotulo}`).join(", ");
  return (
    <div className={cn("db-pstatus", className)} {...resto}>
      <div role="img" aria-label={resumo} className="db-progress db-pstatus__barra">
        {soma > 0 &&
          visiveis
            .filter((p) => p.naBarra !== false)
            .map((p) => <i key={p.rotulo} className={TOM_DA_PARTE[p.tom ?? "neutro"]} style={{ width: `${(100 * p.quantidade) / soma}%` }} />)}
      </div>
      {legenda && visiveis.length > 0 && (
        <div className="db-pstatus__legenda db-small" aria-hidden>
          {visiveis.map((p) => (
            <span key={p.rotulo}>
              {p.sinal !== undefined && <span className={p.tom ? TOM_DA_PARTE[p.tom] : undefined}>{p.sinal}</span>} {p.quantidade} {p.rotulo}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export type AnelProps = ComponentProps<"div"> & {
  /** De 0 a 100. */
  valor: number;
  /** `p` (16px, sem número, ao lado de um rótulo) e `m` (40px); sem ele, 56px. */
  tamanho?: "p" | "m";
};

/** O progresso em anel, com o número no meio (`children` troca o texto). */
export function Anel({ valor, tamanho, className, style, children, ...resto }: AnelProps) {
  const cheio = Math.min(100, Math.max(0, valor));
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={cheio} className={cn("db-ring", tamanho && `db-ring--${tamanho}`, className)} style={{ "--p": cheio, ...style } as CSSProperties} {...resto}>
      <span>{tamanho === "p" ? null : (children ?? `${Math.round(cheio)}%`)}</span>
    </div>
  );
}
