// O menu lateral, para apps com mais de 8 telas (os outros navegam pela faixa). Recolhe a só os ícones (`recolhido`,
// a partir de 961px) e, com `gaveta`, até 960px sai da tela e abre por cima, sobre um véu (`aberto`, `aoFechar`).

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Slot } from "radix-ui";
import { createContext, useContext, useEffect, useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Dica } from "../sobreposicoes/dica";

const ContextoDoMenuLateral = createContext({ recolhido: false });

export type MenuLateralProps = ComponentProps<"aside"> & {
  /** A `MarcaDaFaixa`, no alto. */
  marca?: ReactNode;
  /** O nome da navegação para o leitor de tela. */
  rotulo?: string;
  /** Só os ícones (a partir de 961px): o nome do item some e vai na dica; o rótulo do grupo vira um fio. */
  recolhido?: boolean;
  /** Com ele, o botão de recolher e expandir entra ao lado da marca. */
  aoRecolher?: () => void;
  /** Até 960px o menu sai da tela e vira gaveta por cima do conteúdo, aberta pelo `aberto`. */
  gaveta?: boolean;
  /** A gaveta aberta (só com `gaveta`, até 960px). */
  aberto?: boolean;
  /** Fecha a gaveta: o véu, o Esc e a escolha de um item chamam. */
  aoFechar?: () => void;
};

export function MenuLateral({ marca, rotulo = "Principal", recolhido, aoRecolher, gaveta, aberto, aoFechar, className, children, onClick, ...resto }: MenuLateralProps) {
  const raiz = useRef<HTMLElement>(null);
  const gavetaAberta = Boolean(gaveta && aberto);

  // a gaveta abre com o foco no item atual (sem ele, no primeiro); o Esc fecha e devolve o foco a quem abriu
  useEffect(() => {
    if (!gavetaAberta) return;
    const origem = document.activeElement;
    const menu = raiz.current;
    (menu?.querySelector<HTMLElement>("nav a[aria-current='page']") ?? menu?.querySelector<HTMLElement>("nav a"))?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      aoFechar?.();
      if (origem instanceof HTMLElement) origem.focus();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [gavetaAberta, aoFechar]);

  return (
    <ContextoDoMenuLateral value={{ recolhido: Boolean(recolhido) }}>
      <aside
        ref={raiz}
        className={cn("db-side", recolhido && "db-side--recolhido", gaveta && "db-side--gaveta", gavetaAberta && "is-open", className)}
        onClick={(e) => {
          onClick?.(e);
          // a gaveta fecha ao escolher um item
          if (gavetaAberta && (e.target as Element).closest?.("nav a")) aoFechar?.();
        }}
        {...resto}
      >
        {aoRecolher ? (
          <div className="db-side__topo">
            {marca}
            <Dica texto={recolhido ? "Expandir o menu" : "Recolher o menu"} lado="direita">
              <button type="button" className="db-side__recolher" aria-label="Menu lateral" aria-expanded={!recolhido} onClick={aoRecolher}>
                {recolhido ? <ChevronRight aria-hidden /> : <ChevronLeft aria-hidden />}
              </button>
            </Dica>
          </div>
        ) : (
          marca
        )}
        <nav aria-label={rotulo} className="contents">
          {children}
        </nav>
      </aside>
      {gaveta && <div className={cn("db-side__veu", gavetaAberta && "is-open")} aria-hidden onClick={aoFechar} />}
    </ContextoDoMenuLateral>
  );
}

export type GrupoDoMenuLateralProps = ComponentProps<"div"> & {
  /** O rótulo do grupo ("Engenharia"). */
  rotulo: ReactNode;
};

/** Um grupo de itens com rótulo. */
export function GrupoDoMenuLateral({ rotulo, className, children, ...resto }: GrupoDoMenuLateralProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn("contents", className)} {...resto}>
      <div id={id} className="db-side__group">
        {rotulo}
      </div>
      {children}
    </div>
  );
}

export type ItemDoMenuLateralProps = ComponentProps<"a"> & {
  /** A tela aberta. */
  ativo?: boolean;
  icone?: ReactNode;
  /** O número à direita. */
  contador?: ReactNode;
  /** O contador pede olho (falhas, pendências). */
  atencao?: boolean;
  /** O filho único (o `Link` do app, com o texto dentro) vira o item. */
  asChild?: boolean;
  /** O nome na dica com o menu recolhido; sem ele vale o texto do item, quando é texto. */
  dica?: string;
};

export function ItemDoMenuLateral({ ativo, icone, contador, atencao, asChild, dica, className, children, ...resto }: ItemDoMenuLateralProps) {
  const { recolhido } = useContext(ContextoDoMenuLateral);
  const Raiz = asChild ? Slot.Root : "a";
  const item = (
    <Raiz className={cn(ativo && "is-on", className)} aria-current={ativo ? "page" : undefined} {...resto}>
      {icone}
      <Slot.Slottable>{children}</Slot.Slottable>
      {contador !== undefined && contador !== null && (
        <span className={cn("db-count ml-auto flex-none", atencao && "db-count--warn")}>{contador}</span>
      )}
    </Raiz>
  );
  const nome = dica ?? (typeof children === "string" ? children : undefined);
  if (!recolhido || !nome) return item;
  return (
    <Dica texto={nome} lado="direita">
      {item}
    </Dica>
  );
}
