import { Dialog } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "../lib/cn";
import { CabecaDoModal, PeDoModal } from "./modal";
import type { CabecaDoModalProps, PeDoModalProps } from "./modal";

export type GavetaProps = Omit<ComponentProps<typeof Dialog.Content>, "title"> & {
  aberto: boolean;
  /** Esc, clique fora e o X chamam aqui. */
  aoFechar: () => void;
  /** O nome da gaveta para o leitor de tela, quando não há `CabecaDaGaveta`. */
  rotulo?: string;
};

/** A gaveta pela direita (filtros, avisos). No celular vira a folha de baixo. */
export function Gaveta({ aberto, aoFechar, rotulo, className, children, ...resto }: GavetaProps) {
  return (
    <Dialog.Root open={aberto} onOpenChange={(abrir) => !abrir && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="db-veu db-veu--gaveta">
          <Dialog.Content aria-describedby={undefined} className={cn("db-drawer", className)} {...resto}>
            {rotulo && <Dialog.Title className="sr-only">{rotulo}</Dialog.Title>}
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Título, apoio e o X. */
export function CabecaDaGaveta(props: CabecaDoModalProps) {
  return <CabecaDoModal {...props} />;
}

/** O miolo: ocupa a altura que sobra e rola. */
export function CorpoDaGaveta({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-drawer__body", className)} {...resto} />;
}

/** As ações, presas embaixo. */
export function PeDaGaveta(props: PeDoModalProps) {
  return <PeDoModal {...props} />;
}
