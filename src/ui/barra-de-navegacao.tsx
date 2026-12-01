"use client";

// A barra de navegação do celular (`.barra-celular`, abaixo de 640px), presa embaixo, de vidro (o `--material-barra`
// com o desfoque, o fio em cima), em texto: é o caminho do menu no celular. Até cinco itens, que o app escolhe, cada um
// com uma parte igual da largura; o ativo vai em azul, no peso forte, com o fio azul em cima. Um deles pode abrir o resto do
// menu (o `aoAbrir` ligando o `aberto` do `MenuLateral`, que abre por cima dela, sobre o véu). Acima de 640px o
// `casca.css` a esconde. O kit não conhece o roteador: o consumidor passa o `Link` dele e diz qual item está ativo.
// Na casca:
//
//   <BarraDeNavegacao itens={[{ rotulo: "Notas", href: "/notas" }, ...]} ativo={isARota} Link={Link} />
//   <main className={cn(RECUO_DO_CABECALHO, RECUO_DO_MENU, RECUO_DA_BARRA)}>...</main>

import { cn } from "../lib/cn";
import type { LinkDoMenu } from "./menu-lateral";

/** A altura da barra de navegação, em px, sem a área segura do aparelho. */
export const ALTURA_DA_BARRA = 49;

/** O recuo de baixo do conteúdo sobre a barra presa, só no celular: vai no `main` da casca, junto do `RECUO_DO_MENU`. */
export const RECUO_DA_BARRA = "celular:pb-[calc(49px+env(safe-area-inset-bottom))]";

/** O recuo de baixo com a barra `sempre`, em qualquer largura. */
export const RECUO_DA_BARRA_SEMPRE = "pb-[calc(49px+env(safe-area-inset-bottom))]";

/** Um item da barra: leva ao `href` ou chama `aoAbrir` (o item que abre o menu, a busca...). */
export type ItemDaBarra = {
  rotulo: string;
  href?: string;
  aoAbrir?: () => void;
  /** Decidido pelo app; sem ele vale a função `ativo` da barra. */
  ativo?: boolean;
};

/** As props da `BarraDeNavegacao`. */
export type PropsDaBarraDeNavegacao = {
  /** Até cinco: cada um fica com uma parte igual da largura. */
  itens: ItemDaBarra[];
  /** Diz se o `href` é a rota atual, para o item sem `ativo`. */
  ativo?: (href: string) => boolean;
  Link?: LinkDoMenu;
  /** Em toda largura, não só no celular: o app só de celular (o PWA), que não tem o `MenuLateral`. O `main` leva o
   * `RECUO_DA_BARRA_SEMPRE`. */
  sempre?: boolean;
  /** A largura máxima da barra, em px, centrada (a coluna do app só de celular). */
  larguraMaxima?: number;
  className?: string;
};

const LinkPadrao: LinkDoMenu = ({ href, children, ...resto }) => (
  <a href={href} {...resto}>
    {children}
  </a>
);

// O `casca.css` desenha o ativo pelo `aria-current` e pelo `aria-pressed`; o `is-ativo` repete o desenho para o `Link`
// que não repassa o `aria-current`.

/** A navegação do celular, presa embaixo da tela, só com o rótulo. Acima de 640px não aparece (lá a navegação é o
 * `MenuLateral`), salvo com `sempre`. */
export function BarraDeNavegacao({ itens, ativo, Link = LinkPadrao, sempre, larguraMaxima, className }: PropsDaBarraDeNavegacao) {
  return (
    <nav
      aria-label="Navegação"
      className={cn("barra-celular fixed inset-x-0 bottom-0 z-30", sempre && "is-sempre", larguraMaxima && "mx-auto", className)}
      style={larguraMaxima ? { maxWidth: larguraMaxima } : undefined}
    >
      {itens.map((item) => {
        const noAr = item.ativo ?? (item.href ? (ativo?.(item.href) ?? false) : false);
        const classe = cn("min-w-0 truncate px-1", noAr && "is-ativo");
        return item.href ? (
          <Link key={item.rotulo} href={item.href} onClick={item.aoAbrir} aria-current={noAr ? "page" : undefined} className={classe}>
            {item.rotulo}
          </Link>
        ) : (
          <button key={item.rotulo} type="button" onClick={item.aoAbrir} aria-pressed={noAr || undefined} className={classe}>
            {item.rotulo}
          </button>
        );
      })}
    </nav>
  );
}
