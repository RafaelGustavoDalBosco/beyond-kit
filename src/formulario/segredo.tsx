import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { ComponentProps } from "react";

import { Botao } from "../acoes/botao";
import { Copiar } from "../acoes/copiar";
import { cn } from "../lib/cn";
import { useGrupoDoCampo } from "./campo";

export type SegredoProps = Omit<ComponentProps<"div">, "children"> & {
  valor: string;
};

/** Um segredo (chave, token): mascarado até revelar, com copiar. Valor longo deixa os 4 últimos à vista. */
export function Segredo({ valor, className, ...resto }: SegredoProps) {
  const [revelado, setRevelado] = useState(false);
  const mascarado = "•".repeat(16) + (valor.length > 8 ? valor.slice(-4) : "");
  return (
    <div role="group" className={cn("db-secret", className)} {...useGrupoDoCampo()} {...resto}>
      <span>{revelado ? valor : mascarado}</span>
      <Botao soIcone tipo="fantasma" tamanho="p" className="db-sm" aria-label="Revelar" aria-pressed={revelado} onClick={() => setRevelado(!revelado)}>
        {revelado ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
      </Botao>
      <Copiar texto={valor} />
    </div>
  );
}
