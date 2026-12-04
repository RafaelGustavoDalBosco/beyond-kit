"use client";

// O dock da casca (KIT-46, vindo do hub no DBS-13): a navegação em toda largura, flutuando embaixo e no meio da tela,
// na pílula escura do painel (sempre escura, nos dois temas), com a sombra grande. É a outra casca do kit: o app que
// usa o `Dock` não usa o `MenuLateral` nem a `BarraDeNavegacao`. O item da tela atual vai na pílula clara; o último,
// Mais, abre o resto do menu (os itens e os grupos do `MenuLateral`, em colunas) num flutuante acima dele, e fica aceso
// quando a tela atual não é um dos itens. No celular (abaixo de 640px) o dock ocupa a largura e cada item põe o rótulo
// curto embaixo do ícone; os alvos têm 44px. O kit não conhece o roteador: o consumidor passa o `Link` dele e diz qual
// item está ativo. Na casca:
//
//   <Dock itens={[{ href: "/inicio", rotulo: "Hoje", icone: Sun }, ...]} mais={MENU} ativo={isARota} Link={Link} />
//   <main className={cn(RECUO_DO_CABECALHO, RECUO_DO_DOCK)}>...</main>

import { LayoutGrid, type LucideIcon } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";

import { cn } from "../lib/cn";
import type { ItemDoMenu, LinkDoMenu } from "./menu-lateral";

/** O recuo de baixo do conteúdo sob o `Dock` (a altura dele, a folga até a borda e a área segura do aparelho): vai no
 * `main` da casca, junto do `RECUO_DO_CABECALHO`, sem o `RECUO_DO_MENU`. */
export const RECUO_DO_DOCK = "pb-[calc(88px+env(safe-area-inset-bottom))]";

/** Um item do dock: leva ao `href`, com o ícone antes do rótulo; `curto` é o rótulo do celular. */
export type ItemDoDock = { href: string; rotulo: string; curto?: string; icone: LucideIcon };

/** As props do `Dock`. */
export type PropsDoDock = {
  /** As telas do dia a dia, de três a cinco. */
  itens: ItemDoDock[];
  /** O menu inteiro, no formato do `MenuLateral` (itens soltos e grupos com `filhos`), aberto pelo Mais; sem ele, não há Mais. */
  mais?: ItemDoMenu[];
  /** O rótulo do item que abre o menu; padrão "Mais". */
  rotuloDoMais?: string;
  /** Diz se o `href` é a rota atual. */
  ativo: (href: string) => boolean;
  Link?: LinkDoMenu;
  className?: string;
};

const LinkPadrao: LinkDoMenu = ({ href, children, ...resto }) => (
  <a href={href} {...resto}>
    {children}
  </a>
);

const ITEM_DO_DOCK =
  "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-pilula px-3.5 text-apoio font-medio no-underline transition-colors duration-(--dur-1) hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acao-viva celular:flex-1 celular:flex-col celular:gap-0.5 celular:px-1.5 celular:text-micro [&_svg]:size-[18px] [&_svg]:shrink-0";
const ITEM_FORA = "text-painel-texto-2 hover:bg-painel-3 hover:text-painel-texto";
const ITEM_NO_AR = "bg-painel-texto text-painel";

/** A navegação da casca flutuando embaixo e no meio, em toda largura; o Mais abre o menu inteiro. */
export function Dock({ itens, mais, rotuloDoMais = "Mais", ativo, Link = LinkPadrao, className }: PropsDoDock) {
  const [aberto, setAberto] = useState(false);
  const algumNoAr = itens.some((i) => ativo(i.href));
  const soltos = (mais ?? []).filter((i) => !i.filhos && i.href);
  const grupos = (mais ?? []).filter((i) => i.filhos?.length);
  const fechar = () => setAberto(false);

  return (
    <nav
      aria-label="Navegação"
      className={cn(
        "fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-30 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-1 rounded-pilula bg-painel p-1.5 shadow-g ring-1 ring-painel-linha celular:w-[calc(100vw-24px)]",
        className,
      )}
    >
      {itens.map(({ href, rotulo, curto, icone: Icone }) => {
        const noAr = ativo(href);
        return (
          <Link key={href} href={href} title={rotulo} aria-current={noAr ? "page" : undefined} className={cn(ITEM_DO_DOCK, noAr ? ITEM_NO_AR : ITEM_FORA)}>
            <Icone aria-hidden />
            <span className="celular:hidden">{rotulo}</span>
            <span className="hidden celular:inline">{curto ?? rotulo}</span>
          </Link>
        );
      })}
      {mais && mais.length > 0 && (
        <Popover.Root open={aberto} onOpenChange={setAberto}>
          <Popover.Trigger className={cn(ITEM_DO_DOCK, "cursor-pointer border-0", aberto || !algumNoAr ? ITEM_NO_AR : ITEM_FORA)}>
            <LayoutGrid aria-hidden />
            <span>{rotuloDoMais}</span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              side="top"
              align="center"
              sideOffset={12}
              collisionPadding={12}
              className="menu-flutuante z-50 max-h-[calc(100dvh-160px)] w-[min(720px,calc(100vw-24px))] overflow-y-auto p-3"
            >
              {soltos.length > 0 && (
                <div className={cn("grid grid-cols-3 gap-1 celular:grid-cols-2", grupos.length > 0 && "mb-2 border-b border-borda-suave pb-2")}>
                  {soltos.map((i) => (
                    <ItemDoMais key={i.href} item={i} noAr={ativo(i.href!)} aoAbrir={fechar} Link={Link} />
                  ))}
                </div>
              )}
              {grupos.length > 0 && (
                <div className="grid grid-cols-3 gap-x-3 gap-y-2 celular:grid-cols-1">
                  {grupos.map((g) => (
                    <section key={g.rotulo} className="min-w-0">
                      <h3 className="m-0 px-2 pt-1 pb-1 text-micro font-forte text-texto-apoio">{g.rotulo}</h3>
                      {g.filhos!
                        .filter((f) => f.href)
                        .map((f) => (
                          <ItemDoMais key={f.href} item={f} noAr={ativo(f.href!)} aoAbrir={fechar} Link={Link} />
                        ))}
                    </section>
                  ))}
                </div>
              )}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </nav>
  );
}

/** Um item do menu do Mais: o ícone e o nome; o da tela atual em azul (é interação). */
function ItemDoMais({ item, noAr, aoAbrir, Link }: { item: ItemDoMenu; noAr: boolean; aoAbrir: () => void; Link: LinkDoMenu }) {
  const Icone = item.icone;
  return (
    <Link
      href={item.href!}
      onClick={aoAbrir}
      aria-current={noAr ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-m px-2 text-base text-texto no-underline hover:bg-hover hover:no-underline focus-visible:outline-2 focus-visible:outline-acao-viva",
        noAr && "bg-acao-100 font-forte text-acao-texto hover:bg-acao-100",
      )}
    >
      {Icone && <Icone aria-hidden className="size-[18px] shrink-0 text-texto-apoio" />}
      <span className="min-w-0 truncate">{item.rotulo}</span>
    </Link>
  );
}
