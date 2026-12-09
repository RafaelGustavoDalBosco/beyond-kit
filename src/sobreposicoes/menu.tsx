import { Check } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

/** O menu de ações: `Menu` em volta, `GatilhoDoMenu` com o botão e `ConteudoDoMenu` com os itens. */
export function Menu(props: ComponentProps<typeof DropdownMenu.Root>) {
  return <DropdownMenu.Root {...props} />;
}

/** O filho único (um `Botao`) abre o menu. */
export function GatilhoDoMenu({ asChild = true, ...resto }: ComponentProps<typeof DropdownMenu.Trigger>) {
  return <DropdownMenu.Trigger asChild={asChild} {...resto} />;
}

const LADO = { cima: "top", baixo: "bottom", esquerda: "left", direita: "right" } as const;
const ALINHAMENTO = { inicio: "start", centro: "center", fim: "end" } as const;

export type ConteudoDoMenuProps = Omit<ComponentProps<typeof DropdownMenu.Content>, "side" | "align"> & {
  lado?: keyof typeof LADO;
  alinhamento?: keyof typeof ALINHAMENTO;
};

/** A caixa do menu, em portal, colada ao gatilho. */
export function ConteudoDoMenu({ lado = "baixo", alinhamento = "inicio", sideOffset = 6, collisionPadding = 8, className, ...resto }: ConteudoDoMenuProps) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content side={LADO[lado]} align={ALINHAMENTO[alinhamento]} sideOffset={sideOffset} collisionPadding={collisionPadding} className={cn("db-menu", className)} {...resto} />
    </DropdownMenu.Portal>
  );
}

export type ItemDoMenuProps = Omit<ComponentProps<typeof DropdownMenu.Item>, "onSelect"> & {
  icone?: ReactNode;
  /** A tecla do atalho, só mostrada (`"E"`, `"Del"`). */
  atalho?: string;
  /** Só para o que apaga. */
  perigo?: boolean;
  aoEscolher?: () => void;
};

/** Um item. Com `asChild`, o filho único (o `Link` do roteador) leva o visual e monta o próprio conteúdo. */
export function ItemDoMenu({ icone, atalho, perigo, aoEscolher, asChild, className, children, ...resto }: ItemDoMenuProps) {
  const classe = cn("db-menu__item", perigo && "db-menu__item--danger", className);
  if (asChild)
    return (
      <DropdownMenu.Item asChild className={classe} onSelect={aoEscolher} {...resto}>
        {children}
      </DropdownMenu.Item>
    );
  return (
    <DropdownMenu.Item className={classe} onSelect={aoEscolher} {...resto}>
      {icone}
      <span>{children}</span>
      {atalho && <kbd className="db-kbd">{atalho}</kbd>}
    </DropdownMenu.Item>
  );
}

export type ItemMarcavelDoMenuProps = Omit<ComponentProps<typeof DropdownMenu.CheckboxItem>, "checked" | "onCheckedChange" | "onSelect"> & {
  marcado: boolean;
  aoMudar: (marcado: boolean) => void;
};

/** Um item de marcar (o seletor do que aparece numa lista): marca e desmarca sem fechar o menu. */
export function ItemMarcavelDoMenu({ marcado, aoMudar, className, children, ...resto }: ItemMarcavelDoMenuProps) {
  return (
    <DropdownMenu.CheckboxItem checked={marcado} onCheckedChange={aoMudar} onSelect={(e) => e.preventDefault()} className={cn("db-menu__item", className)} {...resto}>
      {/* <i> e não <span>: o item estica todo span filho. */}
      <i className="db-menu__check" aria-hidden>
        <DropdownMenu.ItemIndicator>
          <Check />
        </DropdownMenu.ItemIndicator>
      </i>
      <span>{children}</span>
    </DropdownMenu.CheckboxItem>
  );
}

/** O título de um grupo de itens. */
export function RotuloDoMenu({ className, ...resto }: ComponentProps<typeof DropdownMenu.Label>) {
  return <DropdownMenu.Label className={cn("db-label db-menu__label", className)} {...resto} />;
}

export function SeparadorDoMenu({ className, ...resto }: ComponentProps<typeof DropdownMenu.Separator>) {
  return <DropdownMenu.Separator className={cn("db-menu__sep", className)} {...resto} />;
}
