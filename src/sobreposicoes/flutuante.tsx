import { Check, Search } from "lucide-react";
import { Popover } from "radix-ui";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

import { Afixo, Entrada } from "../formulario/campo";
import { cn } from "../lib/cn";

/** A caixa flutuante com campo e lista (a troca de empresa, o sino): `Flutuante` em volta, `GatilhoDoFlutuante` com o botão e `ConteudoDoFlutuante` com o campo e os itens. */
export function Flutuante(props: ComponentProps<typeof Popover.Root>) {
  return <Popover.Root {...props} />;
}

/** O filho único (um `Botao`) abre a caixa. */
export function GatilhoDoFlutuante({ asChild = true, ...resto }: ComponentProps<typeof Popover.Trigger>) {
  return <Popover.Trigger asChild={asChild} {...resto} />;
}

const LADO = { cima: "top", baixo: "bottom", esquerda: "left", direita: "right" } as const;
const ALINHAMENTO = { inicio: "start", centro: "center", fim: "end" } as const;

export type ConteudoDoFlutuanteProps = Omit<ComponentProps<typeof Popover.Content>, "side" | "align"> & {
  /** O nome da caixa para o leitor de tela ("Trocar de empresa"). */
  rotulo: string;
  /** Em px; o padrão é 320. */
  largura?: number;
  lado?: keyof typeof LADO;
  alinhamento?: keyof typeof ALINHAMENTO;
};

/** A caixa, em portal, colada ao gatilho. Abre com o foco no primeiro campo; as setas andam entre os itens; fecha no Esc, no clique fora e ao escolher. */
export function ConteudoDoFlutuante({ rotulo, largura = 320, lado = "baixo", alinhamento = "inicio", sideOffset = 6, collisionPadding = 8, className, style, onKeyDown, ...resto }: ConteudoDoFlutuanteProps) {
  function andar(evento: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(evento);
    if (evento.defaultPrevented || (evento.key !== "ArrowDown" && evento.key !== "ArrowUp")) return;
    const itens = Array.from(evento.currentTarget.querySelectorAll<HTMLElement>(".db-menu__item:not([disabled])"));
    if (!itens.length) return;
    evento.preventDefault();
    const passo = evento.key === "ArrowDown" ? 1 : -1;
    const atual = itens.indexOf(document.activeElement as HTMLElement);
    const proximo = atual < 0 ? (passo > 0 ? 0 : itens.length - 1) : (atual + passo + itens.length) % itens.length;
    itens[proximo]?.focus();
  }

  return (
    <Popover.Portal>
      <Popover.Content
        role="dialog"
        aria-label={rotulo}
        side={LADO[lado]}
        align={ALINHAMENTO[alinhamento]}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn("db-menu db-flutuante", className)}
        style={{ width: largura, ...style }}
        onKeyDown={andar}
        {...resto}
      />
    </Popover.Portal>
  );
}

/** O campo de busca no topo da caixa; ganha o foco ao abrir. */
export function CampoDoFlutuante({ className, placeholder = "Buscar", ...resto }: Omit<ComponentProps<"input">, "type">) {
  return (
    <Afixo className={cn("db-flutuante__campo", className)} prefixo={<Search aria-hidden />}>
      <Entrada type="search" autoComplete="off" spellCheck={false} placeholder={placeholder} {...resto} />
    </Afixo>
  );
}

export type ItemDoFlutuanteProps = Omit<ComponentProps<"button">, "type"> & {
  icone?: ReactNode;
  /** A linha menor ("12.345.678/0001-90 · Simples"). */
  apoio?: ReactNode;
  /** O item atual (a empresa aberta): leva o visto. */
  marcado?: boolean;
  aoEscolher?: () => void;
  /** Com `asChild`, o filho único (o `Link` do roteador) leva o visual e monta o próprio conteúdo. */
  asChild?: boolean;
};

/** Um item da lista: escolher fecha a caixa. */
export function ItemDoFlutuante({ icone, apoio, marcado, aoEscolher, asChild, className, onClick, children, ...resto }: ItemDoFlutuanteProps) {
  const classe = cn("db-menu__item db-flutuante__item", marcado && "is-on", className);
  const clicar: ComponentProps<"button">["onClick"] = (evento) => {
    onClick?.(evento);
    aoEscolher?.();
  };
  if (asChild)
    return (
      <Popover.Close asChild className={classe} aria-current={marcado || undefined} onClick={clicar} {...resto}>
        {children}
      </Popover.Close>
    );
  return (
    <Popover.Close type="button" className={classe} aria-current={marcado || undefined} onClick={clicar} {...resto}>
      {icone}
      <span className="db-flutuante__texto">
        <span>{children}</span>
        {apoio != null && <small>{apoio}</small>}
      </span>
      {marcado && <Check aria-hidden className="db-flutuante__visto" />}
    </Popover.Close>
  );
}

/** O título de um grupo de itens ("Pedem atenção"). */
export function RotuloDoFlutuante({ className, ...resto }: ComponentProps<"span">) {
  return <span role="presentation" className={cn("db-label db-menu__label", className)} {...resto} />;
}

/** A frase da lista vazia ("Nenhuma empresa encontrada."). */
export function VazioDoFlutuante({ className, ...resto }: ComponentProps<"p">) {
  return <p className={cn("db-flutuante__vazio", className)} {...resto} />;
}
