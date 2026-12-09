// A marca da Dal Bosco Systems. As imagens moram aqui no pacote.

import type { ComponentProps } from "react";

import { cn } from "../lib/cn";

const BRASAO = new URL("./brasao.webp", import.meta.url).href;
const ESCUDO = new URL("./escudo.webp", import.meta.url).href;

type ImagemProps = Omit<ComponentProps<"img">, "src">;

/** O brasão inteiro, com o nome e o lema: páginas públicas e login, a partir de uns 60px de altura. */
export function Brasao({ className, alt = "Brasão da Dal Bosco Systems", ...resto }: ImagemProps) {
  return <img src={BRASAO} alt={alt} className={cn("w-auto shrink-0", className)} {...resto} />;
}

/** Só o escudo, sem as fitas: o tamanho pequeno (a barra da faixa, o menu lateral). */
export function Escudo({ className, alt = "Brasão da Dal Bosco Systems", ...resto }: ImagemProps) {
  return <img src={ESCUDO} alt={alt} className={cn("w-auto shrink-0", className)} {...resto} />;
}

/** O `src` do brasão inteiro, para a `marcaDagua` da `Faixa`. */
export const SRC_DO_BRASAO = BRASAO;
