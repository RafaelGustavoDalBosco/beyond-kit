// O cartão de efeito, a cascata e a régua de meses.

import { Slot } from "radix-ui";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";

const TOM_DO_EFEITO = { ok: "db-efeito--ok", info: "db-efeito--info", atencao: "db-efeito--atencao", erro: "db-efeito--erro", acao: "db-efeito--acao", apagado: "db-efeito--apagado" } as const;
const CAIXA_DO_EFEITO = { ok: "db-iconbox--ok", info: "db-iconbox--info", atencao: "db-iconbox--warn", erro: "db-iconbox--danger", acao: "db-iconbox--brand", apagado: "" } as const;

export type TomDoEfeito = keyof typeof TOM_DO_EFEITO;

export type CartaoDeEfeitoProps = Omit<ComponentProps<"div">, "children"> & {
  /** O nome do efeito ("Reduz imposto"): é ele, com o ícone, que diz o sentido; a cor só acompanha. */
  rotulo: ReactNode;
  /** O ícone ou o sinal, dentro da caixa no tom do cartão. */
  icone?: ReactNode;
  valor: ReactNode;
  /** A unidade pequena antes do valor ("R$"). */
  unidade?: ReactNode;
  /** O valor é estimado: o "≈" e a `unidade` entram no valor, sob o pontilhado. */
  estimativa?: boolean;
  /** `apagado` é o cartão sem valor (não avaliável, não se aplica): fundo neutro e valor em cinza. */
  tom?: TomDoEfeito;
  /** A linha embaixo do valor. */
  apoio?: ReactNode;
  /** O texto da porta para o detalhe ("Abrir as notas"). Com `aoAbrir` vira botão; com `asChild`, o filho único
   * (o `Link` do app, vazio) vira a porta. Nos dois o clique cobre o cartão inteiro. */
  acao?: ReactNode;
  aoAbrir?: () => void;
  asChild?: boolean;
  /** A primeira carga: o esqueleto no lugar do número. */
  carregando?: boolean;
  children?: ReactNode;
};

/** Um número que tem sentido próprio e não se soma aos vizinhos: rótulo com ícone, valor no tom, apoio e a porta
 * para o detalhe. Vários lado a lado vão no `Efeitos`. */
export function CartaoDeEfeito({ rotulo, icone, valor, unidade, estimativa, tom, apoio, acao, aoAbrir, asChild, carregando, className, children, ...resto }: CartaoDeEfeitoProps) {
  const abre = Boolean(acao !== undefined && (aoAbrir || asChild));
  const Porta = asChild ? Slot.Root : "button";
  return (
    <div className={cn("db-card db-efeito", tom && TOM_DO_EFEITO[tom], abre && "db-card--hover", className)} aria-busy={carregando || undefined} {...resto}>
      <div className="db-efeito__cabeca">
        {icone !== undefined && (
          <span className={cn("db-iconbox", tom && CAIXA_DO_EFEITO[tom])} aria-hidden>
            {icone}
          </span>
        )}
        <span>{rotulo}</span>
      </div>
      {carregando ? (
        <span className="db-skel" style={{ width: "70%", height: 32 }} />
      ) : (
        <div className="db-efeito__valor">
          {estimativa ? (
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
          )}
        </div>
      )}
      {apoio !== undefined && <div className="db-efeito__apoio">{apoio}</div>}
      {acao !== undefined &&
        (abre ? (
          <Porta className="db-efeito__acao" {...(asChild ? undefined : { type: "button" as const, onClick: aoAbrir })}>
            {acao}
            {asChild && <Slot.Slottable>{children}</Slot.Slottable>}
          </Porta>
        ) : (
          <div className="db-efeito__apoio">{acao}</div>
        ))}
      {!asChild && children}
    </div>
  );
}

/** Os cartões de efeito lado a lado, do mesmo tamanho; quebram a linha quando não cabem. */
export function Efeitos({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-efeitos", className)} {...resto} />;
}

const TOM_DA_CASCATA = { neutro: "", ok: "db-cascata--ok", info: "db-cascata--info", atencao: "db-cascata--atencao", erro: "db-cascata--erro" } as const;

export type LinhaDaCascata = {
  rotulo: ReactNode;
  /** O valor já escrito ("R$ 80.278,25"). */
  valor: ReactNode;
  /** O mesmo valor em número, só para o tamanho da barra. */
  quantia: number;
  /** `soma` (a que vale sem ela) empilha, `tira` desconta e `total` fecha a conta: a barra dele sai do zero. */
  operacao?: "soma" | "tira" | "total";
  tom?: keyof typeof TOM_DA_CASCATA;
};

export type CascataProps = Omit<ComponentProps<"ul">, "children"> & {
  linhas: LinhaDaCascata[];
};

const SINAL = { soma: null, tira: ["−", "menos"], total: ["=", "igual a"] } as const;

/** Uma conta de somar e tirar em barras: cada linha começa onde a anterior parou, e o total fecha embaixo. A barra é
 * desenho; o número é o `valor` escrito ao lado. */
export function Cascata({ linhas, className, ...resto }: CascataProps) {
  // onde cada barra começa e termina, na mesma escala
  let corrente = 0;
  const trechos = linhas.map((l) => {
    const operacao = l.operacao ?? "soma";
    if (operacao === "total") return [0, l.quantia] as const;
    const antes = corrente;
    corrente = operacao === "tira" ? corrente - l.quantia : corrente + l.quantia;
    return [antes, corrente] as const;
  });
  const menor = Math.min(0, ...trechos.flat());
  const maior = Math.max(0, ...trechos.flat());
  const largura = maior - menor || 1;
  return (
    <ul className={cn("db-cascata", className)} {...resto}>
      {linhas.map((l, i) => {
        const operacao = l.operacao ?? "soma";
        const [a, b] = trechos[i]!;
        const sinal = SINAL[operacao];
        return (
          <li key={i} className={cn(operacao === "total" ? "db-cascata__total" : TOM_DA_CASCATA[l.tom ?? "neutro"])}>
            <span className="db-cascata__rotulo">
              {sinal && (
                <>
                  <span aria-hidden>{sinal[0]} </span>
                  <span className="sr-only">{sinal[1]} </span>
                </>
              )}
              {l.rotulo}
            </span>
            <span className="db-cascata__valor">{l.valor}</span>
            <span className="db-cascata__barra" aria-hidden>
              <i style={{ "--de": (Math.min(a, b) - menor) / largura, "--tam": Math.abs(b - a) / largura } as CSSProperties} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

const ESTADO_DO_MES = { completo: "", parcial: "db-meses__mes--parcial", falta: "db-meses__mes--falta" } as const;

export type MesDaRegua = {
  estado: keyof typeof ESTADO_DO_MES;
  /** A letra embaixo ("D", "J"). */
  letra?: ReactNode;
  /** O que a dica diz ao passar o ponteiro ("dez/25: só a EFD"). */
  dica?: string;
};

export type ReguaDeMesesProps = Omit<ComponentProps<"div">, "children"> & {
  meses: MesDaRegua[];
  /** O resumo para o leitor de tela ("9 completos, 1 parcial, faltam 2"); a mesma contagem vai escrita ao lado. */
  "aria-label": string;
};

/** Os meses numa linha: o que está completo, o que veio pela metade e o que falta. A cor não fala sozinha: a
 * contagem vai sempre escrita ao lado. */
export function ReguaDeMeses({ meses, className, style, ...resto }: ReguaDeMesesProps) {
  return (
    <div role="img" className={cn("db-meses", className)} style={{ "--n": meses.length, ...style } as CSSProperties} {...resto}>
      {meses.map((m, i) => (
        <span key={i} className={cn("db-meses__mes", ESTADO_DO_MES[m.estado])} title={m.dica}>
          <i />
          {m.letra}
        </span>
      ))}
    </div>
  );
}
