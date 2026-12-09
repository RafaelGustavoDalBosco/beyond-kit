import { ArrowLeft } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";

export type MestreDetalheProps = ComponentProps<"div"> & {
  /** A coluna da esquerda: busca, `Lista` de `Linha` e pé. */
  lista: ReactNode;
  /** Há um item aberto. No celular troca a lista pela ficha. */
  aberto?: boolean;
  /** O "Voltar" do celular: o app fecha o item. */
  aoVoltar?: () => void;
};

/** Lista à esquerda e a ficha do item à direita (`children`). No celular, um de cada vez. */
export function MestreDetalhe({ lista, aberto, aoVoltar, className, children, ...resto }: MestreDetalheProps) {
  return (
    <div className={cn("db-card db-md", aberto && "is-open", className)} {...resto}>
      <div className="db-md__list">{lista}</div>
      <div className="db-md__detail">
        {aoVoltar && (
          <div className="db-md__back">
            <Botao tipo="fantasma" tamanho="p" onClick={aoVoltar}>
              <ArrowLeft aria-hidden />
              Voltar para a lista
            </Botao>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export type CabecaDaFichaProps = Omit<ComponentProps<"div">, "title"> & {
  /** Uma `CaixaDeIcone tamanho="g"` ou um `Avatar`. */
  icone?: ReactNode;
  /** O caminho até o item, em cima do título. */
  trilha?: ReactNode;
  titulo: ReactNode;
  /** Os botões do lado direito. */
  acoes?: ReactNode;
};

/** A cabeça da ficha. Os `children` são os selos e etiquetas embaixo do título. */
export function CabecaDaFicha({ icone, trilha, titulo, acoes, className, children, ...resto }: CabecaDaFichaProps) {
  return (
    <div className={cn("db-md__head", className)} {...resto}>
      {icone}
      <div className="min-w-0 flex-1">
        {trilha}
        <h2 className="db-h2">{titulo}</h2>
        {children !== undefined && <div className="db-rowx mt-2">{children}</div>}
      </div>
      {acoes}
    </div>
  );
}

export function CorpoDaFicha({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-md__body", className)} {...resto} />;
}
