import { Children } from "react";
import type { ComponentProps } from "react";

import { cn } from "../lib/cn";

const TAMANHO = { p: "db-avatar--sm", m: "", g: "db-avatar--lg" } as const;

export type TamanhoDoAvatar = keyof typeof TAMANHO;

export type AvatarProps = ComponentProps<"span"> & {
  /** O nome da pessoa: dá as iniciais e o texto lido. */
  nome?: string;
  /** A foto; sem ela, saem as iniciais. */
  imagem?: string;
  tamanho?: TamanhoDoAvatar;
  /** Fundo claro, para quem não é o destaque. */
  suave?: boolean;
};

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? "";
  const ultima = partes.length > 1 ? (partes[partes.length - 1]?.[0] ?? "") : "";
  return (primeira + ultima).toUpperCase();
}

/** A pessoa em um círculo: foto, iniciais do `nome` ou o que vier em `children` ("+3"). */
export function Avatar({ nome, imagem, tamanho = "m", suave, className, children, ...resto }: AvatarProps) {
  return (
    <span role={nome ? "img" : undefined} aria-label={nome} title={nome} className={cn("db-avatar", TAMANHO[tamanho], suave && "db-avatar--soft", className)} {...resto}>
      {imagem ? <img src={imagem} alt="" /> : (children ?? (nome ? iniciais(nome) : null))}
    </span>
  );
}

export type GrupoDeAvataresProps = ComponentProps<"span"> & {
  /** Quantos aparecem; o resto vira "+N". */
  maximo?: number;
  /** O tamanho do "+N", igual ao dos avatares do grupo. */
  tamanho?: TamanhoDoAvatar;
};

/** Avatares sobrepostos. */
export function GrupoDeAvatares({ maximo, tamanho = "p", className, children, ...resto }: GrupoDeAvataresProps) {
  const todos = Children.toArray(children);
  const visiveis = maximo === undefined ? todos : todos.slice(0, maximo);
  const sobra = todos.length - visiveis.length;
  return (
    <span className={cn("db-avatars", className)} {...resto}>
      {visiveis}
      {sobra > 0 && (
        <Avatar tamanho={tamanho} suave aria-label={`mais ${sobra}`}>
          +{sobra}
        </Avatar>
      )}
    </span>
  );
}
