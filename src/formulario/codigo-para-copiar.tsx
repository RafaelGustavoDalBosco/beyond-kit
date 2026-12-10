import type { ComponentProps, ReactNode } from "react";

import { Copiar } from "../acoes/copiar";
import { cn } from "../lib/cn";
import { useGrupoDoCampo } from "./campo";

export type CodigoParaCopiarProps = Omit<ComponentProps<"div">, "children"> & {
  /** O código inteiro, à vista (o PIX copia e cola, uma linha digitável). */
  valor: string;
  /** O texto do botão de copiar; sem ele, "Copiar código". */
  rotuloCopiar?: ReactNode;
  /** O copiar é a ação principal da tela: botão primário, grande e na largura toda. */
  principal?: boolean;
  /** O nome do código para o leitor de tela, quando ele está fora de um `Campo`. */
  rotulo?: string;
  aoCopiar?: () => void;
};

/** Um código longo inteiro e legível (sem máscara), que se seleciona num toque, com o copiar embaixo. Para segredo, o `Segredo`. */
export function CodigoParaCopiar({ valor, rotuloCopiar = "Copiar código", principal, rotulo, aoCopiar, className, ...resto }: CodigoParaCopiarProps) {
  const doCampo = useGrupoDoCampo();
  return (
    <div role="group" aria-label={doCampo["aria-labelledby"] ? undefined : rotulo} className={cn("db-codigo", className)} {...doCampo} {...resto}>
      <div className="db-codigo__texto">{valor}</div>
      <Copiar tipo={principal ? "primario" : "contorno"} tamanho={principal ? "g" : "m"} largo={principal} texto={valor} aoCopiar={aoCopiar}>
        {rotuloCopiar}
      </Copiar>
    </div>
  );
}
