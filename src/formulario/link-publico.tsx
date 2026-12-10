import { ExternalLink } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { Copiar } from "../acoes/copiar";
import { cn } from "../lib/cn";
import { Entrada } from "./campo";

export type LinkPublicoProps = Omit<ComponentProps<"div">, "children"> & {
  /** O endereço inteiro. */
  valor: string;
  /** O link existe mas não funciona: esmaecido, riscado e sem o abrir. Diga "Desligado" em palavra ao lado. */
  desligado?: boolean;
  /** Com ele, o botão que abre o link em outra aba ("Abrir"). */
  rotuloAbrir?: ReactNode;
  /** O nome do campo para o leitor de tela. */
  rotulo?: string;
  /** O texto do botão de copiar; sem ele, "Copiar link". */
  rotuloCopiar?: ReactNode;
  aoCopiar?: () => void;
};

/** O link só de leitura, com o copiar e o abrir. */
export function LinkPublico({ valor, desligado, rotuloAbrir, rotulo = "Link público", rotuloCopiar = "Copiar link", aoCopiar, className, ...resto }: LinkPublicoProps) {
  return (
    <div className={cn("db-linkpub", desligado && "is-off", className)} {...resto}>
      <Entrada readOnly aria-label={desligado ? `${rotulo} (desligado)` : rotulo} value={valor} className="db-mono" onFocus={(evento) => evento.currentTarget.select()} />
      <Copiar tipo="contorno" tamanho="m" texto={valor} aoCopiar={aoCopiar}>
        {rotuloCopiar}
      </Copiar>
      {rotuloAbrir != null && !desligado && (
        <Botao asChild>
          <a href={valor} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden />
            {rotuloAbrir}
          </a>
        </Botao>
      )}
    </div>
  );
}
