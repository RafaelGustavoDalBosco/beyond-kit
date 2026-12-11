// As abas da tela. Dentro da faixa (`AbasDaFaixa`) trocam de cor sozinhas.
// Abas que trocam o conteúdo no lugar: `Abas` + `ListaDeAbas` + `Aba` + `PainelDaAba`.
// Abas na faixa com o conteúdo trocado por condição no corpo: `AbasSoltas` (sem raiz em volta da tela).
// Abas que trocam de rota: `AbasDeRota` + `AbaDeRota` (cada aba é o `Link` do app).

import { Slot, Tabs } from "radix-ui";
import { useId } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Dica } from "../sobreposicoes/dica";

type ContadorDaAba = {
  /** O número ao lado do texto. */
  contador?: ReactNode;
  /** O contador pede olho (pendências); o texto da aba já diz o quê. */
  atencao?: boolean;
};

function Contador({ contador, atencao }: ContadorDaAba) {
  if (contador === undefined || contador === null) return null;
  return <span className={cn("db-count", atencao && "db-count--warn")}>{contador}</span>;
}

export type AbasProps = Omit<ComponentProps<typeof Tabs.Root>, "value" | "defaultValue" | "onValueChange"> & {
  /** A aba aberta, quando o app controla. */
  valor?: string;
  /** A aba que abre primeiro, quando o app não controla. */
  valorInicial?: string;
  aoMudar?: (valor: string) => void;
};

export function Abas({ valor, valorInicial, aoMudar, ...resto }: AbasProps) {
  return <Tabs.Root value={valor} defaultValue={valorInicial} onValueChange={aoMudar} {...resto} />;
}

export function ListaDeAbas({ className, ...resto }: ComponentProps<typeof Tabs.List>) {
  return <Tabs.List className={cn("db-tabs", className)} {...resto} />;
}

export type AbaProps = Omit<ComponentProps<typeof Tabs.Trigger>, "value"> & ContadorDaAba & { valor: string };

export function Aba({ valor, contador, atencao, children, ...resto }: AbaProps) {
  return (
    <Tabs.Trigger value={valor} {...resto}>
      {children}
      <Contador contador={contador} atencao={atencao} />
    </Tabs.Trigger>
  );
}

export type PainelDaAbaProps = Omit<ComponentProps<typeof Tabs.Content>, "value"> & { valor: string };

export function PainelDaAba({ valor, ...resto }: PainelDaAbaProps) {
  return <Tabs.Content value={valor} {...resto} />;
}

export type ItemDasAbasSoltas<T extends string = string> = ContadorDaAba & {
  valor: T;
  rotulo: ReactNode;
  /** A aba de algo pausado ou desligado: fica esmaecida, mas continua abrindo. */
  apagada?: boolean;
  /** A aba travada: não abre e as setas pulam por ela. Diga o porquê na `dica`. */
  desativada?: boolean;
  /** A dica da aba, no foco e ao passar o mouse; na `desativada`, o porquê. */
  dica?: ReactNode;
};

export type AbasSoltasProps<T extends string = string> = Omit<ComponentProps<"div">, "children"> & {
  /** A aba aberta. */
  valor: T;
  aoMudar: (valor: T) => void;
  itens: ItemDasAbasSoltas<T>[];
  /**
   * A base dos ids, a mesma do `PainelDasAbasSoltas`: cada aba ganha `id` e a aberta o `aria-controls` do painel,
   * e o leitor de tela liga a aba ao conteúdo. Sem ela as abas não apontam para painel nenhum.
   */
  idDasAbas?: string;
};

/** O id da aba de um valor (e o do painel dela) sob a base `idDasAbas`. */
function idDaAba(base: string, valor: string) {
  return `${base}-aba-${valor}`;
}
function idDoPainel(base: string, valor: string) {
  return `${base}-painel-${valor}`;
}

/**
 * A lista de abas sem a raiz do `Abas` em volta: vai na faixa (`AbasDaFaixa`) e o app troca o conteúdo
 * do corpo pelo `valor`. As setas, Home e End andam entre as abas, como na `ListaDeAbas`.
 */
export function AbasSoltas<T extends string = string>({ valor, aoMudar, itens, idDasAbas, className, ...resto }: AbasSoltasProps<T>) {
  const automatico = useId();
  const base = idDasAbas ?? automatico;
  function teclar(e: KeyboardEvent<HTMLDivElement>) {
    // As setas, Home e End andam só entre as abas que abrem.
    const livres = itens.filter((item) => !item.desativada);
    const atual = livres.findIndex((item) => item.valor === valor);
    const ultimo = livres.length - 1;
    const destino =
      e.key === "ArrowRight" ? (atual >= ultimo ? 0 : atual + 1)
      : e.key === "ArrowLeft" ? (atual <= 0 ? ultimo : atual - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? ultimo
      : -1;
    const item = livres[destino];
    if (!item) return;
    e.preventDefault();
    aoMudar(item.valor);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[itens.indexOf(item)]?.focus();
  }
  return (
    <div role="tablist" className={cn("db-tabs", className)} {...resto} onKeyDown={teclar}>
      {itens.map((item) => {
        const aberta = item.valor === valor;
        // `aria-disabled`, não `disabled`: o desligado não recebe o ponteiro e esconderia a dica.
        const aba = (
          <button
            key={item.valor}
            type="button"
            role="tab"
            id={idDaAba(base, item.valor)}
            aria-controls={aberta && idDasAbas ? idDoPainel(idDasAbas, item.valor) : undefined}
            aria-selected={aberta}
            aria-disabled={item.desativada || undefined}
            tabIndex={aberta ? 0 : -1}
            className={cn(aberta && "is-on", item.apagada && "is-off")}
            onClick={() => {
              if (!item.desativada) aoMudar(item.valor);
            }}
          >
            {item.rotulo}
            <Contador contador={item.contador} atencao={item.atencao} />
          </button>
        );
        return item.dica == null ? aba : <Dica key={item.valor} texto={item.dica} lado="baixo">{aba}</Dica>;
      })}
    </div>
  );
}

export type PainelDasAbasSoltasProps = ComponentProps<"div"> & {
  /** A mesma base das `AbasSoltas`. */
  idDasAbas: string;
  /** A aba aberta, cujo conteúdo o painel mostra. */
  valor: string;
};

/**
 * O conteúdo das `AbasSoltas`, marcado como `tabpanel` e ligado à aba aberta. Não desenha caixa nenhuma
 * (`display: contents`): o conteúdo segue no layout do corpo; `className` troca isso quando o painel precisa de caixa.
 */
export function PainelDasAbasSoltas({ idDasAbas, valor, className, ...resto }: PainelDasAbasSoltasProps) {
  return (
    <div
      role="tabpanel"
      id={idDoPainel(idDasAbas, valor)}
      aria-labelledby={idDaAba(idDasAbas, valor)}
      className={cn("db-painel-solto", className)}
      {...resto}
    />
  );
}

/** A fila das abas que são links. */
export function AbasDeRota({ className, ...resto }: ComponentProps<"nav">) {
  return <nav className={cn("db-tabs", className)} {...resto} />;
}

export type AbaDeRotaProps = ComponentProps<"a"> &
  ContadorDaAba & {
    /** A rota aberta. */
    ativa?: boolean;
    /** O filho único (o `Link` do app, com o texto dentro) vira a aba. */
    asChild?: boolean;
  };

export function AbaDeRota({ ativa, contador, atencao, asChild, className, children, ...resto }: AbaDeRotaProps) {
  const Raiz = asChild ? Slot.Root : "a";
  return (
    <Raiz className={cn(ativa && "is-on", className)} aria-current={ativa ? "page" : undefined} {...resto}>
      <Slot.Slottable>{children}</Slot.Slottable>
      <Contador contador={contador} atencao={atencao} />
    </Raiz>
  );
}
