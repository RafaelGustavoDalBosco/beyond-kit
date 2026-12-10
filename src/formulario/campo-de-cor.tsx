import { useState } from "react";
import type { ComponentProps } from "react";

import { cn } from "../lib/cn";
import { useCampo } from "./campo";

const HEX = /^#[0-9a-f]{6}$/i;

export type CampoDeCorProps = Omit<ComponentProps<"div">, "children" | "onChange"> & {
  /** A cor em "#rrggbb". */
  valor: string;
  aoMudar: (cor: string) => void;
  /** O código da cor numa entrada de texto ao lado, para colar ou digitar; sem ele, o código é só lido. */
  editavel?: boolean;
  desativado?: boolean;
};

/** A cor escolhida no seletor do navegador, com o código ao lado. Dentro de um `Campo`, o rótulo dele aponta para o seletor. */
export function CampoDeCor({ valor, aoMudar, editavel, desativado, className, ...resto }: CampoDeCorProps) {
  const ligacao = useCampo();
  // O seletor nativo só aceita "#rrggbb": enquanto o texto é digitado, ele fica na última cor inteira.
  const [ultima, setUltima] = useState(HEX.test(valor) ? valor.toLowerCase() : "");
  if (HEX.test(valor) && valor.toLowerCase() !== ultima) setUltima(valor.toLowerCase());
  return (
    <div className={cn("db-cor", className)} {...resto}>
      <input type="color" className="db-cor__amostra" value={ultima} disabled={desativado} onChange={(evento) => aoMudar(evento.target.value)} {...ligacao} />
      {editavel ? (
        // Entrada nativa, não a `Entrada`: o id do `Campo` é do seletor.
        <input
          className="db-input db-mono"
          aria-label="Código da cor"
          spellCheck={false}
          maxLength={7}
          value={valor}
          disabled={desativado}
          onChange={(evento) => aoMudar(evento.target.value)}
        />
      ) : (
        <span className="db-cor__codigo">{valor.toUpperCase()}</span>
      )}
    </div>
  );
}
