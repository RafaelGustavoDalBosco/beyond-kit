import { ChevronDown } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { RodapePublico } from "../casca/rodape";
import { Cartao } from "../dados/cartao";
import { cn } from "../lib/cn";
import { SRC_DO_BRASAO } from "../marca/marca";

// A página pública do produto (a home, fora do login). Cada bloco funciona solto, na ordem que o produto montar.
// Os textos, os links (o `Link` do roteador, por filhos) e a imagem da tela são do produto; a rota e o SEO também.

/** O invólucro da página pública: o fundo creme e a cor do texto. */
export function PaginaPublica({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db db-pub", className)} {...resto} />;
}

/** O miolo centralizado, para as seções de baixo. */
export function MioloPublico({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-pub__in", className)} {...resto} />;
}

export type MolduraPublicaProps = Omit<ComponentProps<"div">, "title"> & {
  /** A marca no alto (a `MarcaDoProduto`, o nome da casa). */
  marca?: ReactNode;
  /** A linha em caixa alta em cima do título (o assunto da página). */
  rotulo?: ReactNode;
  /** O assunto da página; sem ele (o conteúdo já traz o cabeçalho) o alto fica só com a `marca`. */
  titulo?: ReactNode;
  frase?: ReactNode;
  /** A versão do app, ao lado da assinatura no `RodapePublico` ("Um produto da Dal Bosco Systems · v1.2.0"). */
  versao?: ReactNode;
  /** O que vai no `RodapePublico`, embaixo da assinatura. */
  rodape?: ReactNode;
  /** Coluna mais larga (672px), para a página com mais conteúdo. */
  larga?: boolean;
  /** Coluna de 960px, para a página com tabela ou formulário largo (a cotação do fornecedor). Vence o `larga`. */
  ampla?: boolean;
};

/**
 * A moldura das páginas avulsas sem login (assinar, verificar, link compartilhado): a marca e o assunto no alto, o
 * conteúdo no meio (um `CartaoPublico`) e a assinatura com o brasão e a `versao` no pé. Sem `titulo`, o assunto pode
 * ir no próprio conteúdo (o `CartaoPublico` com rótulo, título e frase).
 */
export function MolduraPublica({ marca, rotulo, titulo, frase, versao, rodape, larga, ampla, className, children, ...resto }: MolduraPublicaProps) {
  return (
    <PaginaPublica className={cn("db-pub__moldura", larga && !ampla && "db-pub__moldura--larga", ampla && "db-pub__moldura--ampla", className)} {...resto}>
      <main>
        {(marca || rotulo || titulo || frase) && (
          <header>
            {marca}
            {rotulo && <div className="db-label">{rotulo}</div>}
            {titulo && <h1 className="db-h1">{titulo}</h1>}
            {frase && <p className="db-muted">{frase}</p>}
          </header>
        )}
        {children}
      </main>
      <RodapePublico versao={versao}>{rodape}</RodapePublico>
    </PaginaPublica>
  );
}

export type CartaoPublicoProps = Omit<ComponentProps<"div">, "title"> & {
  rotulo?: ReactNode;
  titulo?: ReactNode;
  frase?: ReactNode;
};

/** O cartão do meio da `MolduraPublica`: o rótulo, o título, a frase e o conteúdo. */
export function CartaoPublico({ rotulo, titulo, frase, className, children, ...resto }: CartaoPublicoProps) {
  return (
    <Cartao respiro className={cn("db-stack", className)} {...resto}>
      {(rotulo || titulo || frase) && (
        <div className="db-pub__cartao">
          {rotulo && <div className="db-label">{rotulo}</div>}
          {titulo && <h2 className="db-h2">{titulo}</h2>}
          {frase && <p className="db-muted">{frase}</p>}
        </div>
      )}
      {children}
    </Cartao>
  );
}

export type MarcaDoProdutoProps = Omit<ComponentProps<"span">, "children"> & {
  /** O ícone, a sigla ou a imagem dentro do quadrado na cor do produto. */
  emblema: ReactNode;
  nome: ReactNode;
  /** O filho único (o `Link` do app ou um `<a>`, vazio) vira a marca: a marca como link. */
  asChild?: boolean;
  /** Só com `asChild`: o link. */
  children?: ReactNode;
};

/** A marca do produto: o emblema na cor de ação e o nome. Com `asChild`, o `Link` filho vira a marca. */
export function MarcaDoProduto({ emblema, nome, asChild, className, children, ...resto }: MarcaDoProdutoProps) {
  const Raiz = asChild ? Slot.Root : "span";
  return (
    <Raiz className={cn("db-brand", className)} {...resto}>
      <span className="db-pub__logo">{emblema}</span>
      <span className="db-brand__name">{nome}</span>
      {asChild && <Slot.Slottable>{children}</Slot.Slottable>}
    </Raiz>
  );
}

export type TopoPublicoProps = Omit<ComponentProps<"header">, "title"> & {
  marca: ReactNode;
  /** Os links das seções (`<a href="#recursos">`); somem no celular. */
  links?: ReactNode;
  /** Entrar e o botão principal (`Botao`); sobre a faixa o primário sai em ouro. */
  acoes?: ReactNode;
  /** O brasão em marca d'água; `false` tira. */
  marcaDagua?: string | false;
};

/**
 * O topo da home: a faixa azul-marinho com a barra (marca, links, ações) e, dentro dela, o herói (o `HeroiDoProduto`
 * vai nos filhos).
 */
export function TopoPublico({ marca, links, acoes, marcaDagua = SRC_DO_BRASAO, className, children, ...resto }: TopoPublicoProps) {
  return (
    <header className={cn("db-hero db-pub__topo", className)} {...resto}>
      {marcaDagua && <img className="db-hero__mark" src={marcaDagua} alt="" />}
      <div className="db-top__in">
        {marca}
        <span className="db-top__grow" />
        {links && <nav className="db-nav" aria-label="Seções">{links}</nav>}
        <span className="db-top__grow" />
        {acoes}
      </div>
      {children}
    </header>
  );
}

export type HeroiDoProdutoProps = Omit<ComponentProps<"div">, "title"> & {
  /** A linha de cima, em caixa alta. */
  rotulo?: ReactNode;
  /** O título; o trecho dentro de `<em>` sai em ouro. */
  titulo: ReactNode;
  frase?: ReactNode;
  /** Os botões (`Botao tamanho="g"`). */
  acoes?: ReactNode;
  /** A tela do produto, à direita (uma `TelaDoProduto`); sem ela o herói fica centralizado. */
  tela?: ReactNode;
  /** As provas curtas embaixo dos botões, uma por item (`<><b>ICMS, ST, PIS/COFINS</b> e IPI</>`): o trecho em `<b>` destaca. */
  provas?: ReactNode[];
};

/** O herói: o que o produto faz, em uma frase, e a tela dele saindo da faixa. */
export function HeroiDoProduto({ rotulo, titulo, frase, acoes, tela, provas, className, ...resto }: HeroiDoProdutoProps) {
  return (
    <div className={cn("db-pub__heroi", !tela && "db-pub__heroi--so", className)} {...resto}>
      <div>
        {rotulo && <span className="db-label db-label--accent">{rotulo}</span>}
        <h1 className="db-pub__titulo">{titulo}</h1>
        {frase && <p className="db-pub__frase">{frase}</p>}
        {acoes && <div className="db-pub__acoes">{acoes}</div>}
        {provas && provas.length > 0 && (
          <ul className="db-pub__provas">
            {provas.map((prova, i) => (
              <li key={i}>{prova}</li>
            ))}
          </ul>
        )}
      </div>
      {tela}
    </div>
  );
}

/** A moldura da tela do produto no herói, levemente inclinada: dentro vai a imagem, o vídeo ou um trecho montado com o kit. */
export function TelaDoProduto({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-pub__tela", className)} {...resto} />;
}

export type SecaoPublicaProps = Omit<ComponentProps<"section">, "title"> & {
  rotulo?: ReactNode;
  titulo: ReactNode;
  frase?: ReactNode;
};

/** Uma seção da home: rótulo, título, frase e o conteúdo. O `id` é a âncora dos links do topo. */
export function SecaoPublica({ rotulo, titulo, frase, className, children, ...resto }: SecaoPublicaProps) {
  return (
    <section className={cn("db-pub__secao", className)} {...resto}>
      <header>
        {rotulo && <span className="db-label db-label--accent">{rotulo}</span>}
        <h2>{titulo}</h2>
        {frase && <p>{frase}</p>}
      </header>
      {children}
    </section>
  );
}

/** Os passos de "como funciona", numerados na ordem do processo. */
export function Passos({ itens, className, ...resto }: Omit<ComponentProps<"ol">, "children"> & { itens: { titulo: ReactNode; frase: ReactNode }[] }) {
  return (
    <ol className={cn("db-pub__grade m-0 list-none p-0", className)} {...resto}>
      {itens.map((item, i) => (
        <li key={i} className="db-card db-card--pad">
          <span className="db-pub__passo" aria-hidden>{i + 1}</span>
          <h3 className="db-h3">{item.titulo}</h3>
          <p>{item.frase}</p>
        </li>
      ))}
    </ol>
  );
}

export type Recurso = { icone: ReactNode; titulo: ReactNode; frase: ReactNode; novo?: boolean };

/** A grade dos recursos: ícone na cor do produto, título e frase. `novo` põe o selo ao lado do título. */
export function Recursos({ itens, className, ...resto }: Omit<ComponentProps<"ul">, "children"> & { itens: Recurso[] }) {
  return (
    <ul className={cn("db-pub__grade m-0 list-none p-0", className)} {...resto}>
      {itens.map((item, i) => (
        <li key={i} className="db-card db-card--pad">
          <span className="db-iconbox db-iconbox--brand" aria-hidden>{item.icone}</span>
          <div className="db-pub__recurso">
            <h3 className="db-h3">{item.titulo}</h3>
            {item.novo && <span className="db-badge db-badge--brand">Novo</span>}
          </div>
          <p>{item.frase}</p>
        </li>
      ))}
    </ul>
  );
}

/** As perguntas frequentes, recolhíveis; a primeira começa aberta. */
export function Perguntas({ itens, className, ...resto }: Omit<ComponentProps<"div">, "children"> & { itens: { pergunta: ReactNode; resposta: ReactNode }[] }) {
  return (
    <div className={cn("db-card db-card--pad py-2", className)} {...resto}>
      {itens.map((item, i) => (
        <details key={i} className="db-pub__pergunta" open={i === 0}>
          <summary>
            {item.pergunta}
            <ChevronDown aria-hidden />
          </summary>
          <div>{item.resposta}</div>
        </details>
      ))}
    </div>
  );
}

export type ChamadaFinalProps = Omit<ComponentProps<"div">, "title"> & {
  titulo: ReactNode;
  frase?: ReactNode;
  /** O botão (`Botao tipo="primario" tamanho="g"`); aqui ele sai em ouro. */
  acao?: ReactNode;
  marcaDagua?: string | false;
};

/** A chamada final: o bloco azul-marinho com a pergunta, a frase e o botão. */
export function ChamadaFinal({ titulo, frase, acao, marcaDagua = SRC_DO_BRASAO, className, ...resto }: ChamadaFinalProps) {
  return (
    <div className={cn("db-pub__chamada", className)} {...resto}>
      {marcaDagua && <img src={marcaDagua} alt="" />}
      <div>
        <h2>{titulo}</h2>
        {frase && <p>{frase}</p>}
      </div>
      {acao && <div>{acao}</div>}
    </div>
  );
}
