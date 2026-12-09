import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import type { ComponentProps } from "react";

import { Botao } from "../acoes/botao";
import { Afixo, Entrada } from "./campo";

export type CampoDeSenhaProps = Omit<ComponentProps<"input">, "type">;

/** A senha, com o botão de mostrar e ocultar. O `className` vai no invólucro; o resto, na entrada. */
export function CampoDeSenha({ className, ...resto }: CampoDeSenhaProps) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Afixo
      className={className}
      prefixo={<Lock aria-hidden />}
      sufixo={
        <Botao soIcone tipo="fantasma" tamanho="p" className="db-sm" aria-label="Mostrar senha" aria-pressed={visivel} onClick={() => setVisivel(!visivel)}>
          {visivel ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </Botao>
      }
    >
      <Entrada {...resto} type={visivel ? "text" : "password"} />
    </Afixo>
  );
}
