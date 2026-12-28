// A faixa: o cabeçalho azul-marinho do kit. Uma barra (escudo e nome, navegação, busca, avisos, tema, usuário) e um
// corpo que muda por tela. Botão, aba, contador e segmentado trocam de cor sozinhos quando estão dentro dela (CSS).

import { Search } from "lucide-react";
import { Slot } from "radix-ui";
import { useEffect, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Escudo } from "../marca/marca";

export type FaixaProps = ComponentProps<"header"> & {
  /** O `src` do brasão inteiro, em marca d'água no canto (decorativo). */
  marcaDagua?: string;
  /** `inicio`: saudação e números, corpo alto. `tela`: trilha, título, ações e abas, corpo mais baixo. */
  variante?: "inicio" | "tela";
  /** O conteúdo sobe sobre a faixa; a `Tela` logo abaixo leva `sobe` também. */
  sobe?: boolean;
  /** Só a barra, presa no topo: é uma segunda faixa, que o app mostra quando a página rolou (`useFaixaRecolhida`);
   * a faixa inteira continua no lugar dela, então nada pula. */
  recolhida?: boolean;
  /** A faixa do celular: barra curta e os números em fila que rola de lado. */
  compacta?: boolean;
};

export function Faixa({ marcaDagua, variante = "inicio", sobe, recolhida, compacta, className, children, ...resto }: FaixaProps) {
  return (
    <header
      className={cn(
        "db-hero",
        variante === "tela" && "db-hero--page",
        sobe && "db-hero--lift",
        recolhida && "db-hero--bar",
        compacta && "db-hero--compact",
        className,
      )}
      {...resto}
    >
      {marcaDagua && !recolhida && <img className="db-hero__mark" src={marcaDagua} alt="" />}
      {children}
    </header>
  );
}

export type BarraDaFaixaProps = ComponentProps<"div"> & {
  /** A `MarcaDaFaixa`. */
  marca?: ReactNode;
  /** A `NavegacaoDaFaixa`; no celular fica de fora (a navegação é a `BarraDoCelular`). */
  navegacao?: ReactNode;
  /** Busca, avisos, tema e usuário, nessa ordem. */
  acoes?: ReactNode;
};

/** A barra da faixa: a marca à esquerda, a navegação no meio e as ações à direita. */
export function BarraDaFaixa({ marca, navegacao, acoes, className, children, ...resto }: BarraDaFaixaProps) {
  return (
    <div className={cn("db-top__in", className)} {...resto}>
      {marca}
      <span className="db-top__grow" />
      {navegacao}
      {navegacao && <span className="db-top__grow" />}
      {acoes}
      {children}
    </div>
  );
}

export type MarcaDaFaixaProps = ComponentProps<"a"> & {
  /** O nome ao lado do escudo ("Dal Bosco Systems"). */
  nome: ReactNode;
  /** A linha pequena embaixo do nome ("Hub"). */
  apoio?: ReactNode;
  /** O filho único (o `Link` do app, vazio) vira a marca. */
  asChild?: boolean;
  /** A marca do produto no lugar do escudo: o ícone, a sigla ou a `<img>` do produto, no quadrado da cor de ação
   * (o mesmo da `MarcaDoProduto`); a `<img>` direta vai sem o fundo, que ela já traz. Sem ele, o escudo da Dal Bosco. */
  emblema?: ReactNode;
};

/** O escudo (ou o `emblema` do produto) com o nome, que leva para o início. */
export function MarcaDaFaixa({ nome, apoio, asChild, emblema, className, children, ...resto }: MarcaDaFaixaProps) {
  const Raiz = asChild ? Slot.Root : "a";
  return (
    <Raiz className={cn("db-brand", className)} {...resto}>
      {emblema ? <span className="db-pub__logo db-brand__emblema">{emblema}</span> : <Escudo />}
      {apoio ? (
        <span>
          <span className="db-brand__name">{nome}</span>
          <br />
          <span className="db-brand__sub">{apoio}</span>
        </span>
      ) : (
        <span className="db-brand__name">{nome}</span>
      )}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}

/** A navegação da faixa: até umas 6 telas; o resto vai em "Mais". */
export function NavegacaoDaFaixa({ className, "aria-label": rotulo = "Principal", ...resto }: ComponentProps<"nav">) {
  return <nav className={cn("db-nav", className)} aria-label={rotulo} {...resto} />;
}

export type ItemDaFaixaProps = ComponentProps<"a"> & {
  /** A tela aberta. */
  ativo?: boolean;
  /** O ícone antes do texto (`<Sun />`). */
  icone?: ReactNode;
  /** O filho único (o `Link` do app, com o texto dentro) vira o item. */
  asChild?: boolean;
};

export function ItemDaFaixa({ ativo, icone, asChild, className, children, ...resto }: ItemDaFaixaProps) {
  const Raiz = asChild ? Slot.Root : "a";
  return (
    <Raiz className={cn(ativo && "is-on", className)} aria-current={ativo ? "page" : undefined} {...resto}>
      {icone}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}

export type BotaoDaNavegacaoProps = ComponentProps<"button"> & {
  /** O ícone antes do texto (`<LayoutGrid />`). */
  icone?: ReactNode;
};

/** O item da navegação que é botão e não link: o "Mais", que abre um `Menu` (vai dentro do `GatilhoDoMenu`). */
export function BotaoDaNavegacao({ icone, type = "button", children, ...resto }: BotaoDaNavegacaoProps) {
  return (
    <button type={type} {...resto}>
      {icone}
      {children}
    </button>
  );
}

export type BotaoDeBuscaProps =ComponentProps<"button"> & {
  /** O atalho que abre a busca, mostrado na tecla. */
  atalho?: string;
};

/** O botão que abre a busca (a paleta); o texto padrão é "Buscar". */
export function BotaoDeBusca({ atalho = "Ctrl K", className, type = "button", children = "Buscar", ...resto }: BotaoDeBuscaProps) {
  return (
    <button type={type} className={cn("db-searchbtn", className)} {...resto}>
      <Search aria-hidden />
      <span>{children}</span>
      <kbd className="db-kbd">{atalho}</kbd>
    </button>
  );
}

export type BotaoDaFaixaProps = ComponentProps<"button"> & {
  /** Botão só de ícone: o nome é obrigatório. Com `aviso`, diga no nome ("Avisos, 3 novos"). */
  "aria-label": string;
  /** O ponto de aviso no canto. */
  aviso?: boolean;
};

/** O botão de ícone da barra (avisos, tema, busca no celular). */
export function BotaoDaFaixa({ aviso, className, type = "button", children, ...resto }: BotaoDaFaixaProps) {
  return (
    <button type={type} className={cn("db-topbtn", className)} {...resto}>
      {children}
      {aviso && <b aria-hidden />}
    </button>
  );
}

export type CorpoDaFaixaProps = ComponentProps<"div"> & {
  /** As ações da tela, à direita (botões; o primário sai em ouro). */
  lado?: ReactNode;
  /** Os `NumerosDaFaixa`, à direita. */
  numeros?: ReactNode;
  /** Uma linha embaixo do título e do apoio: o segmentado de mês, uma `Selecao`, botões pequenos. */
  controles?: ReactNode;
};

/** O corpo da faixa: o conteúdo (rótulo, título, apoio) à esquerda e o `lado` ou os `numeros` à direita. */
export function CorpoDaFaixa({ lado, numeros, controles, className, children, ...resto }: CorpoDaFaixaProps) {
  return (
    <div className={cn("db-hero__body", className)} {...resto}>
      <div>
        {children}
        {controles && <div className="db-hero__controls">{controles}</div>}
      </div>
      {lado && <div className="db-hero__side">{lado}</div>}
      {numeros}
    </div>
  );
}

/** A fila de números da faixa. */
export function NumerosDaFaixa({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-hero__kpis", className)} {...resto} />;
}

export type NumeroDaFaixaProps = ComponentProps<"div"> & {
  rotulo: ReactNode;
  valor: ReactNode;
  /** A linha de baixo; com `atencao`, é ela que diz o porquê ("14 atrasadas"). */
  apoio?: ReactNode;
  /** Pinta o valor em ouro: o número que pede olho. */
  atencao?: boolean;
  /** O número que está bem: leva o sinal ● antes do valor (sobre a faixa a cor não muda, o sinal é que diz). */
  ok?: boolean;
  /** O número que é falha (envios que falharam): leva o sinal ✕ antes do valor, nunca o ouro do `atencao`. */
  erro?: boolean;
  /** O número de apoio, que não pede olho (o que só transitou): o valor sai na tinta mais fraca da faixa. */
  apagado?: boolean;
  /** Com ele o número vira botão e abre o que explica o valor (a cotação, o limite). */
  aoAbrir?: () => void;
};

export function NumeroDaFaixa({ rotulo, valor, apoio, atencao, ok, erro, apagado, aoAbrir, className, ...resto }: NumeroDaFaixaProps) {
  // Com `aoAbrir` a raiz é um <button>; o tipo fica o do <div> para as props de quem já usa não mudarem.
  const Raiz = (aoAbrir ? "button" : "div") as "div";
  return (
    <Raiz className={cn("db-hero__kpi", atencao && "is-warn", erro && "is-erro", apagado && "is-apagado", className)} {...(aoAbrir ? { type: "button", onClick: aoAbrir } : undefined)} {...resto}>
      <span className="db-label">{rotulo}</span>
      <b>
        {erro && <span className="db-hero__erro" aria-hidden>✕ </span>}
        {ok && <span className="db-hero__ok" aria-hidden>● </span>}
        {valor}
      </b>
      {apoio && <small>{apoio}</small>}
    </Raiz>
  );
}

/** As abas da tela dentro da faixa (a `ListaDeAbas`, as `AbasSoltas` ou as `AbasDeRota` vão dentro). */
export function AbasDaFaixa({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-hero__tabs", className)} {...resto} />;
}

/** Diz se a página rolou além de `limite` (em px): é a hora de mostrar a faixa recolhida. */
export function useFaixaRecolhida(limite = 160) {
  const [recolhida, setRecolhida] = useState(false);
  useEffect(() => {
    const ver = () => setRecolhida(window.scrollY > limite);
    ver();
    window.addEventListener("scroll", ver, { passive: true });
    return () => window.removeEventListener("scroll", ver);
  }, [limite]);
  return recolhida;
}
