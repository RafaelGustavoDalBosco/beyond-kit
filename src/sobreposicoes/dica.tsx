import { Tooltip } from "radix-ui";
import { useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

/** Vai uma vez na raiz do app; sem ele a `Dica` não funciona. */
export function ProvedorDeDicas({ delayDuration = 300, ...resto }: ComponentProps<typeof Tooltip.Provider>) {
  return <Tooltip.Provider delayDuration={delayDuration} {...resto} />;
}

const LADO = { cima: "top", baixo: "bottom", esquerda: "left", direita: "right" } as const;

export type DicaProps = Omit<ComponentProps<typeof Tooltip.Content>, "side" | "content"> & {
  /** O texto curto da dica. */
  texto: ReactNode;
  lado?: keyof typeof LADO;
  /** No celular, o toque no filho abre e fecha a dica (o número que se explica); o toque fora fecha. Sem ela, a dica só abre no foco e no mouse. */
  abreAoToque?: boolean;
  /** O filho único (botão, link) que mostra a dica no foco e ao passar o mouse. */
  children: ReactNode;
};

/** A dica: explica um botão só de ícone ou um número. Nunca guarda informação que só existe nela. */
export function Dica({ texto, lado = "cima", abreAoToque, sideOffset = 8, collisionPadding = 8, className, children, ...resto }: DicaProps) {
  const [aberta, setAberta] = useState(false);
  const toque = useRef<{ eraToque: boolean; estavaAberta: boolean }>({ eraToque: false, estavaAberta: false });

  // O Radix fecha a dica no pointerdown e no clique do gatilho e ignora o toque; o toque decide depois dele.
  const doToque = abreAoToque
    ? {
        onPointerDown: (evento: { pointerType: string }) => {
          toque.current = { eraToque: evento.pointerType === "touch", estavaAberta: aberta };
        },
        onClick: () => {
          if (!toque.current.eraToque) return;
          const abrir = !toque.current.estavaAberta;
          setTimeout(() => setAberta(abrir), 0);
        },
      }
    : undefined;

  return (
    <Tooltip.Root {...(abreAoToque ? { open: aberta, onOpenChange: setAberta } : undefined)}>
      <Tooltip.Trigger asChild {...doToque}>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side={LADO[lado]} sideOffset={sideOffset} collisionPadding={collisionPadding} className={cn("db-tip", className)} {...resto}>
          {texto}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
