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

/** Uma coluna de links do `RodapePublico`: o título e os links (o `Link` do roteador ou `<a>`), um por item. */
export type ColunaDoRodape = { titulo: ReactNode; links: ReactNode[]; rotulo?: string };

export type RodapePublicoProps = ComponentProps<"footer"> & {
  versao?: ReactNode;
  /** A marca do produto (a `MarcaDoProduto` ou o logo), no alto à esquerda, acima da assinatura. */
  marca?: ReactNode;
  /** O resumo do produto, embaixo da `marca`. */
  resumo?: ReactNode;
  /** As colunas de links ao lado da marca ("Produto", "Acesso"); o `rotulo` dá nome ao `<nav>`. */
  colunas?: ColunaDoRodape[];
};

/**
 * A assinatura com o brasão, só nas páginas públicas (a home, as telas sem login). Com `marca`, `resumo` ou `colunas`,
 * vira o rodapé da home: em cima, a marca e o resumo à esquerda e as colunas de links ao lado; embaixo, a assinatura.
 */
export function RodapePublico({ versao, marca, resumo, colunas, className, children, ...resto }: RodapePublicoProps) {
  const assinatura = (
    <>
      <Brasao />
      <span>
        Um produto da <b className="text-tinta">Dal Bosco Systems</b>
        {versao && <> · {versao}</>}
      </span>
      <span className="db-label" lang="la">
        Imaginatio est ipsa humana existentia
      </span>
      {children}
    </>
  );
  if (!marca && !resumo && !colunas?.length)
    return (
      <footer className={cn("db-foot db-foot--crest", className)} {...resto}>
        {assinatura}
      </footer>
    );
  return (
    <footer className={cn("db-pub__rodape", className)} {...resto}>
      <div className="db-pub__rodape-grade">
        <div>
          {marca}
          {resumo && <p className="db-pub__rodape-resumo">{resumo}</p>}
        </div>
        {colunas?.map((coluna, i) => (
          <nav key={i} className="db-pub__rodape-coluna" aria-label={coluna.rotulo}>
            <b>{coluna.titulo}</b>
            <ul>
              {coluna.links.map((link, j) => (
                <li key={j}>{link}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="db-foot db-foot--crest">{assinatura}</div>
    </footer>
  );
}
