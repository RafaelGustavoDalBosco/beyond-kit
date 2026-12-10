// O contexto na barra da faixa: o que vale para todas as telas de dentro de um registro (a empresa, a loja)
// fica na barra, à esquerda: de quem é o dado, de quando e se está em dia. As três peças vão dentro do
// `ContextoDaFaixa`, que entra no `marca` da `BarraDaFaixa` dos apps de menu lateral.

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";

/** A fila do contexto, à esquerda da barra: o seletor, o passo de período e o sinal, nessa ordem. Quebra a linha
 * quando não cabe. */
export function ContextoDaFaixa({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-ctxgrupo", className)} {...resto} />;
}

export type SeletorDoContextoProps = Omit<ComponentProps<"button">, "children"> & {
  /** As letras no quadrado ("MR"). */
  sigla: ReactNode;
  /** De quem é o dado ("Mercado Rocha Ltda"). */
  nome: ReactNode;
  /** A linha pequena embaixo (o documento, o regime, a cidade). */
  apoio?: ReactNode;
  /** Quem só tem um registro: sai sem a seta e sem ser botão. */
  fixo?: boolean;
};

/** O registro aberto, nas cores da faixa. É o gatilho da troca: o app põe a lista dele no `Flutuante`. */
export function SeletorDoContexto({ sigla, nome, apoio, fixo, className, type = "button", ...resto }: SeletorDoContextoProps) {
  const miolo = (
    <>
      <span className="db-ctx__sigla" aria-hidden>
        {sigla}
      </span>
      <span className="db-ctx__texto">
        <span className="db-ctx__nome">{nome}</span>
        {apoio !== undefined && <span className="db-ctx__apoio">{apoio}</span>}
      </span>
    </>
  );
  if (fixo) return <div className={cn("db-ctx", className)}>{miolo}</div>;
  return (
    <button type={type} className={cn("db-ctx", className)} aria-haspopup="dialog" {...resto}>
      {miolo}
      <ChevronDown aria-hidden />
    </button>
  );
}

export type PassoDePeriodoProps = Omit<ComponentProps<"div">, "children"> & {
  /** O período aberto, como se lê ("Nov 2026", "Semana 49"). */
  periodo: ReactNode;
  /** A marca ao lado do período ("parcial"): o mês em andamento. */
  marca?: ReactNode;
  /** Sem ele, o passo para trás fica desligado. */
  aoVoltar?: () => void;
  /** Sem ele, o passo para a frente fica desligado (o último período). */
  aoAvancar?: () => void;
  /** Com ele o período vira botão e abre a lista de períodos. */
  aoAbrir?: () => void;
  /** Os nomes dos passos para o leitor de tela. */
  nomeDoAnterior?: string;
  nomeDoProximo?: string;
  /** A largura mínima do período (`"9rem"`, `"12ch"`), centrado nela: as setas não andam quando o período troca de
   * largura ("Mai 2026" e "Set 2026"). */
  larguraDoPeriodo?: string;
};

/** O período passo a passo: anterior, o aberto e o próximo. Leva `aria-label` dizendo o que é ("Competência"). */
export function PassoDePeriodo({ periodo, marca, aoVoltar, aoAvancar, aoAbrir, nomeDoAnterior = "Período anterior", nomeDoProximo = "Próximo período", larguraDoPeriodo, className, style, ...resto }: PassoDePeriodoProps) {
  const fixo = larguraDoPeriodo ? ({ "--periodo-largura": larguraDoPeriodo } as CSSProperties) : undefined;
  return (
    <div role="group" className={cn("db-seg db-periodo", larguraDoPeriodo && "db-periodo--fixo", className)} style={fixo ? { ...fixo, ...style } : style} {...resto}>
      <button type="button" aria-label={nomeDoAnterior} disabled={!aoVoltar} onClick={aoVoltar}>
        <ChevronLeft aria-hidden />
      </button>
      <button type="button" className="is-on" aria-current="true" disabled={!aoAbrir} onClick={aoAbrir}>
        {periodo}
        {marca !== undefined && <span className="db-periodo__marca">{marca}</span>}
      </button>
      <button type="button" aria-label={nomeDoProximo} disabled={!aoAvancar} onClick={aoAvancar}>
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

const TOM_DO_SINAL = { ok: "", atencao: "db-sinal--atencao", erro: "db-sinal--erro" } as const;

export type SinalDoContextoProps = ComponentProps<"span"> & {
  /** `ok` é o em dia (só o ponto e o texto); `atencao` e `erro` pintam o sinal inteiro. O texto diz o estado: a cor
   * sozinha não diz nada. */
  tom?: keyof typeof TOM_DO_SINAL;
  /** O sistema está trabalhando: o giro (ou o `icone`) no lugar do ponto. */
  trabalhando?: boolean;
  /** No lugar do ponto ou do giro (o `IconeDoApp` do produto, por exemplo). */
  icone?: ReactNode;
};

/** O estado do dado na barra ("Leitura do ERP · hoje, 08:12", "Atualizando a conta"). */
export function SinalDoContexto({ tom = "ok", trabalhando, icone, className, children, ...resto }: SinalDoContextoProps) {
  return (
    <span role="status" className={cn("db-refresh db-sinal", TOM_DO_SINAL[tom], className)} {...resto}>
      {icone ?? (trabalhando ? <span className="db-spinner" aria-hidden /> : <span className="db-dot" aria-hidden />)}
      {children}
    </span>
  );
}
