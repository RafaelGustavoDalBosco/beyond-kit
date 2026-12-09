import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Brasao } from "../marca/marca";

const PONTO = { ok: "db-dot--ok", atencao: "db-dot--warn", erro: "db-dot--danger" } as const;

export type RodapeProps = ComponentProps<"footer"> & {
  /** O estado do app em palavras ("Tudo no ar"); o ponto ao lado segue o `tom`. */
  estado?: ReactNode;
  tom?: keyof typeof PONTO;
  /** A versão do app ("v2.0.0"). */
  versao?: ReactNode;
};

/** O rodapé de dentro do app: estado, versão e, à direita, os links (os filhos). Nunca leva o brasão. */
export function Rodape({ estado, tom = "ok", versao, className, children, ...resto }: RodapeProps) {
  return (
    <footer className={cn("db-foot", className)} {...resto}>
      {estado && (
        <>
          <span className={cn("db-dot", PONTO[tom])} aria-hidden />
          <span>{estado}</span>
        </>
      )}
      {versao && <span className="db-tag">{versao}</span>}
      <span className="db-foot__grow" />
      {children}
    </footer>
  );
}

export type RodapePublicoProps = ComponentProps<"footer"> & {
  versao?: ReactNode;
};

/** A assinatura com o brasão, só nas páginas públicas (a home, as telas sem login). */
export function RodapePublico({ versao, className, children, ...resto }: RodapePublicoProps) {
  return (
    <footer className={cn("db-foot db-foot--crest", className)} {...resto}>
      <Brasao />
      <span>
        Um produto da <b className="text-tinta">Dal Bosco Systems</b>
        {versao && <> · {versao}</>}
      </span>
      <span className="db-label" lang="la">
        Imaginatio est ipsa humana existentia
      </span>
      {children}
    </footer>
  );
}
