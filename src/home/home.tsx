// A página pública (a home, fora do login), no modelo "vitrine do produto": o cabeçalho, o herói com
// a tela do produto, as seções (como funciona, recursos), a chamada final no escuro e o rodapé com a assinatura da
// Dal Bosco Systems. O visual mora no publico.css (classes .pub-*); cada bloco funciona solto, na ordem que o
// projeto montar. Os textos, os links (o Link do roteador) e a imagem da tela são do projeto; o SEO e a rota também.
// Os blocos que mostram o produto funcionando (a vitrine animada, o quadro de celular e o simulador com abas) só
// desenham a moldura: as cenas, as abas e as contas vêm do projeto (KIT-39).

import type { LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";
import { AssinaturaDalBosco } from "../marca/marca";
import { Aba, Abas, ConteudoDaAba, TrilhoDeAbas } from "../ui/abas";
import { Emblema } from "../ui/emblema";
import { Selo } from "../ui/selo";

/** A marca do produto: o emblema na cor da marca (`--marca`) e o nome, para o cabeçalho público, o rodapé e as telas
 * sem login (vai no `marca` de cada um). `sigla` entra no lugar do ícone. */
export function MarcaDoProduto({ icone, sigla, nome }: { icone?: LucideIcon; sigla?: ReactNode; nome: ReactNode }) {
  return (
    <>
      <Emblema icone={icone} sigla={sigla} tamanho="sm" className="bg-(--marca) text-(--marca-sobre)" />
      {nome}
    </>
  );
}

/** O cabeçalho preso no alto: a marca, os links das seções (somem na tela estreita) e as ações (Entrar e o botão
 * principal, que some no celular). */
export function CabecalhoPublico({ marca, links, acoes }: { marca: ReactNode; links?: ReactNode; acoes?: ReactNode }) {
  return (
    <header className="pub-topo">
      <div className="pub-envolve">
        <div className="pub-marca">{marca}</div>
        {links && <nav aria-label="Seções">{links}</nav>}
        {acoes && <div className="pub-topo-acoes">{acoes}</div>}
      </div>
    </header>
  );
}

/**
 * O herói, no fundo da página (nunca em azul cheio): a linha de cima (`rotulo`), o título (o trecho em <em> ganha a
 * cor de ação), a frase e os botões à esquerda, e a tela do produto à direita (empilha na tela estreita). `provas`
 * são as frases curtas de baixo ("ICMS, ST e PIS/COFINS"), com a parte forte em <b>.
 */
export function HeroiDoProduto({
  rotulo,
  titulo,
  frase,
  acoes,
  provas,
  midia,
}: {
  rotulo?: ReactNode;
  titulo: ReactNode;
  frase?: ReactNode;
  acoes?: ReactNode;
  provas?: ReactNode[];
  midia?: ReactNode;
}) {
  return (
    <section className={cn("pub-heroi", !midia && "is-sem-midia")}>
      <div className="pub-envolve">
        <div className="min-w-0">
          {rotulo && <span className="pub-rotulo">{rotulo}</span>}
          <h1>{titulo}</h1>
          {frase && <p className="pub-heroi-frase">{frase}</p>}
          {acoes && <div className="pub-heroi-botoes">{acoes}</div>}
          {provas && provas.length > 0 && (
            <div className="pub-provas">
              {provas.map((p, i) => (
                <span key={i}>{p}</span>
              ))}
            </div>
          )}
        </div>
        {midia && <div className="min-w-0">{midia}</div>}
      </div>
    </section>
  );
}

/** A moldura de uma tela do produto no herói (a barra com os três pontos, levemente inclinada); dentro vai a imagem
 * da tela ou o JSX dela. */
export function TelaDoProduto({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("pub-palco", className)}>
      <div className="pub-tela">
        <div aria-hidden className="pub-tela-barra">
          <i />
          <i />
          <i />
        </div>
        {children}
      </div>
    </div>
  );
}

/** Uma seção da home: a linha de cima (`rotulo`), o título e a frase, e o conteúdo. `id` é a âncora dos links do cabeçalho. */
export function SecaoPublica({
  id,
  rotulo,
  titulo,
  frase,
  children,
}: {
  id?: string;
  rotulo?: ReactNode;
  titulo?: ReactNode;
  frase?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="pub-secao">
      <div className="pub-envolve">
        {(rotulo || titulo || frase) && (
          <div className="pub-secao-cab">
            {rotulo && <span className="pub-rotulo">{rotulo}</span>}
            {titulo && <h2>{titulo}</h2>}
            {frase && <p>{frase}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

/** Os passos de "como funciona", numerados (a ordem é a do processo). */
export function Passos({ itens }: { itens: { titulo: ReactNode; frase: ReactNode }[] }) {
  return (
    <ol className="pub-passos">
      {itens.map((p, i) => (
        <li key={i} className="pub-passo">
          <span aria-hidden className="pub-passo-n numero">
            {i + 1}
          </span>
          <h3>{p.titulo}</h3>
          <p>{p.frase}</p>
        </li>
      ))}
    </ol>
  );
}

/** A grade dos recursos: o ícone num quadrado neutro, o título e a frase. `novo` põe o selo "Novo" ao lado do
 * título, no destaque (o segundo realce, nunca o azul). */
export function Recursos({
  itens,
}: {
  itens: { icone: LucideIcon; titulo: ReactNode; frase: ReactNode; novo?: boolean }[];
}) {
  return (
    <div className="pub-recursos">
      {itens.map(({ icone: Icone, titulo, frase, novo }, i) => (
        <article key={i} className="pub-recurso">
          <div aria-hidden className="pub-recurso-ic">
            <Icone />
          </div>
          {novo ? (
            // o título vai num span: no flex, o texto solto com <b> ou <em> viraria um item por pedaço
            <h3 className="pub-recurso-novo">
              <span>{titulo}</span>
              <Selo tom="destaque" tamanho="sm">
                Novo
              </Selo>
            </h3>
          ) : (
            <h3>{titulo}</h3>
          )}
          <p>{frase}</p>
        </article>
      ))}
    </div>
  );
}

/** A moldura de um celular (o aro na cor do texto, o canto redondo), para as cenas do cliente dentro da vitrine:
 * dentro vai a tela do celular, uma coisa embaixo da outra. */
export function QuadroDeCelular({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("pub-celular", className)}>{children}</div>;
}

/** Uma aba do `SimuladorComAbas`: o rótulo, os controles (os `Deslizante` com `rotulo`) e o resultado (os `Destaque`). */
export type AbaDoSimulador = { valor: string; aba: ReactNode; controles: ReactNode; resultado: ReactNode };

/**
 * O simulador da home: o bloco com as abas sublinhadas em cima e, embaixo, os controles à esquerda e a área recuada
 * do resultado à direita (empilha no celular). A conta é do projeto; o kit só desenha. Sem `valor`, as abas guardam a
 * escolha sozinhas (`valorInicial`); com `valor` e `aoMudar`, o projeto acompanha a aba (o título da seção que muda
 * com ela).
 */
export function SimuladorComAbas({
  itens,
  rotulo,
  valor,
  valorInicial,
  aoMudar,
}: {
  itens: AbaDoSimulador[];
  /** Para o leitor de tela: o que as abas trocam. */
  rotulo: string;
  valor?: string;
  valorInicial?: string;
  aoMudar?: (valor: string) => void;
}) {
  return (
    <Abas
      value={valor}
      defaultValue={valor === undefined ? (valorInicial ?? itens[0]?.valor) : undefined}
      onValueChange={aoMudar}
      className="pub-simulador"
    >
      <TrilhoDeAbas aria-label={rotulo}>
        {itens.map((x) => (
          <Aba key={x.valor} value={x.valor}>
            {x.aba}
          </Aba>
        ))}
      </TrilhoDeAbas>
      {itens.map((x) => (
        <ConteudoDaAba key={x.valor} value={x.valor} className="pub-simulador-corpo">
          <div className="pub-simulador-controles">{x.controles}</div>
          <div className="pub-simulador-resultado">{x.resultado}</div>
        </ConteudoDaAba>
      ))}
    </Abas>
  );
}

/** A chamada final: a faixa escura de ponta a ponta com a pergunta, a frase e o botão (o `Botao` primário do kit). */
export function ChamadaFinal({ titulo, frase, acao }: { titulo: ReactNode; frase?: ReactNode; acao?: ReactNode }) {
  return (
    <section className="pub-chamada">
      <div className="pub-envolve">
        <div className="min-w-0">
          <h2>{titulo}</h2>
          {frase && <p>{frase}</p>}
        </div>
        {acao && <div className="pub-chamada-acao">{acao}</div>}
      </div>
    </section>
  );
}

/** O rodapé público da home: a marca e a frase do produto, as colunas de links e, embaixo, a assinatura com o
 * brasão da Dal Bosco Systems. Nunca nas telas sem login: as molduras já desenham o brasão, e ele sairia duas vezes
 * (KIT-34). */
export function RodapePublico({
  marca,
  sobre,
  colunas,
}: {
  marca: ReactNode;
  sobre?: ReactNode;
  colunas: { titulo: string; links: ReactNode[] }[];
}) {
  return (
    <footer className="pub-rodape">
      <div className="pub-envolve pub-rodape-grade" style={{ "--colunas": colunas.length || 1 } as CSSProperties}>
        <div className="min-w-0">
          <div className="pub-marca">{marca}</div>
          {sobre && <p className="pub-rodape-sobre">{sobre}</p>}
        </div>
        {colunas.map((c) => (
          <nav key={c.titulo} aria-label={c.titulo} className="pub-rodape-coluna">
            <b>{c.titulo}</b>
            <ul>
              {c.links.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="pub-rodape-assinatura">
        <AssinaturaDalBosco como="div" className="mt-0 pb-0" />
      </div>
    </footer>
  );
}
