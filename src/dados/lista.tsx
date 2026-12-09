import { ArrowRight, ChevronRight, Info } from "lucide-react";
import { Slot } from "radix-ui";
import { useEffect, useId, useRef } from "react";
import type { ComponentProps, CSSProperties, ReactNode, RefObject } from "react";

import { juntarRefs } from "../formulario/refs";
import { cn } from "../lib/cn";
import { Dica } from "../sobreposicoes/dica";
import { Anel } from "./numero";

export type ListaProps = ComponentProps<"div"> & {
  /** Um fio entre as linhas. */
  dividida?: boolean;
  /** J/K levam o foco pelas linhas que abrem (`aoAbrir`); o Enter abre a do foco. */
  atalhos?: boolean;
};

/** A pilha de linhas dentro de um cartão. */
export function Lista({ dividida, atalhos, ref, className, ...resto }: ListaProps) {
  const lista = useRef<HTMLDivElement>(null);
  useAtalhosDaLista(lista, LINHA_QUE_ABRE, atalhos);
  return <div ref={juntarRefs(lista, ref)} data-atalhos={atalhos || undefined} className={cn("db-list", dividida && "db-list--divided", className)} {...resto} />;
}

/** O que recebe o foco em cada linha da `Lista` (o botão do `aoAbrir`). */
export const LINHA_QUE_ABRE = ".db-line__abre";

function digitando(alvo: EventTarget | null) {
  return alvo instanceof HTMLElement && (alvo.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(alvo.tagName));
}

/**
 * J/K levam o foco pelos `alvo` de dentro da `lista` (a `Lista atalhos` já liga; na `Tabela`, `"tr[tabindex]"`).
 * Fora de campo, sem menu aberto e só quando nenhum diálogo cobre a lista (com o detalhe aberto, J/K são da barra dele).
 * Com duas listas na tela, age a do foco; sem foco em nenhuma, a primeira.
 */
export function useAtalhosDaLista(lista: RefObject<HTMLElement | null>, alvo = LINHA_QUE_ABRE, ligado = true) {
  useEffect(() => {
    if (!ligado) return;
    function aoTeclar(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || digitando(e.target)) return;
      const tecla = e.key.toLowerCase();
      if (tecla !== "j" && tecla !== "k") return;
      const raiz = lista.current;
      if (!raiz || document.querySelector('[role="menu"]')) return;
      const dialogos = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
      const topo = dialogos[dialogos.length - 1];
      if (topo && topo !== raiz.closest('[role="dialog"], [role="alertdialog"]')) return;
      const daVez = document.activeElement?.closest("[data-atalhos]") ?? (topo ?? document).querySelector("[data-atalhos]");
      if (daVez && daVez !== raiz && raiz.hasAttribute("data-atalhos")) return;
      const todas = Array.from(raiz.querySelectorAll<HTMLElement>(alvo));
      if (!todas.length) return;
      e.preventDefault();
      const i = todas.indexOf(document.activeElement as HTMLElement);
      const n = tecla === "j" ? i + 1 : i < 0 ? 0 : i - 1;
      todas[Math.max(0, Math.min(todas.length - 1, n))]?.focus();
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [lista, alvo, ligado]);
}

export type ColunaDaLinha = {
  conteudo: ReactNode;
  /** Largura fixa (número em px), a mesma em todas as linhas da lista. */
  largura?: string | number;
  /** Alinha à direita, com algarismos de largura igual. */
  numero?: boolean;
  esconderNoCelular?: boolean;
};

export type LinhaProps = Omit<ComponentProps<"div">, "title"> & {
  /** O que abre a linha: uma `CaixaDeIcone`, um `Avatar`. */
  icone?: ReactNode;
  titulo: ReactNode;
  apoio?: ReactNode;
  /** A dica que aparece ao parar o mouse na linha que abre: o botão cobre a linha e esconde o `title` dos selos. */
  dica?: string;
  /** As colunas alinhadas do lado direito (data, valor, selo), antes do `direita`. */
  colunas?: ColunaDaLinha[];
  /** O lado direito: `Contador`, `Selo`, `Ponto`, valor, ou um botão próprio da linha. */
  direita?: ReactNode;
  /** A seta do fim: a linha leva a outra tela. */
  seta?: boolean;
  /** A linha escolhida (no mestre e detalhe). */
  ativa?: boolean;
  /** A linha inteira abre o registro, por um botão. Com ela o `asChild` não vale. */
  aoAbrir?: () => void;
  /** A linha esmaecida: o registro inativo, desligado ou fora de uso. Continua clicável. */
  apagada?: boolean;
  /** A caixa de marcar na frente (aparece com o `aoMarcar`); marcar não abre a linha. */
  marcada?: boolean;
  aoMarcar?: (marcada: boolean) => void;
  /** O filho único (o `Link` do roteador, um `<a>`, um `<button>`) vira a linha; o conteúdo entra nele. */
  asChild?: boolean;
};

/** Uma linha: caixa de marcar, ícone, título, apoio, colunas, lado direito e seta. */
export function Linha({ icone, titulo, apoio, dica, colunas, direita, seta, ativa, apagada, aoAbrir, marcada, aoMarcar, asChild, className, children, ...resto }: LinhaProps) {
  const idDoTitulo = useId();
  const Raiz = asChild && !aoAbrir ? Slot.Root : "div";
  const texto = (
    <>
      <span className="db-line__title block" id={aoMarcar ? idDoTitulo : undefined}>
        {titulo}
      </span>
      {apoio !== undefined && <span className="db-line__sub block">{apoio}</span>}
    </>
  );
  return (
    <Raiz className={cn("db-line", aoAbrir && "db-line--abre", apagada && "db-line--apagada", (ativa || marcada) && "is-on", className)} aria-current={(!aoAbrir && ativa) || undefined} {...resto}>
      {aoMarcar && (
        <label className="db-check db-line__check">
          <input type="checkbox" aria-labelledby={idDoTitulo} checked={!!marcada} onChange={(e) => aoMarcar(e.target.checked)} />
        </label>
      )}
      {icone}
      {aoAbrir ? (
        // O botão é só o texto e cobre a linha pelo ::after: o `direita` fica fora dele (botão não cabe em botão).
        <button type="button" className="db-line__main db-line__abre" aria-current={ativa || undefined} title={dica} onClick={aoAbrir}>
          {texto}
        </button>
      ) : (
        <span className="db-line__main">{texto}</span>
      )}
      {colunas?.map((c, i) => (
        <span
          key={i}
          className={cn("db-line__col", c.numero && "db-num", c.esconderNoCelular && "db-line__col--hide")}
          style={c.largura !== undefined ? ({ "--largura": typeof c.largura === "number" ? `${c.largura}px` : c.largura } as CSSProperties) : undefined}
        >
          {c.conteudo}
        </span>
      ))}
      {direita}
      {seta && <ChevronRight aria-hidden />}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}

export type CabecaDaListaProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** O nome da coluna do título (o "Nome", o "Cliente"). */
  titulo?: ReactNode;
  /** Os nomes das colunas, com a mesma `largura`, `numero` e `esconderNoCelular` das `colunas` das linhas. */
  colunas?: ColunaDaLinha[];
  /** Guarda o lugar da caixa de marcar, quando as linhas têm o `aoMarcar`. */
  marcar?: boolean;
  /** O mesmo ícone das linhas, guardado invisível, para o título alinhar. */
  icone?: ReactNode;
  /** O mesmo lado direito das linhas (um selo, um botão), guardado invisível. */
  direita?: ReactNode;
  /** Guarda o lugar da seta, quando as linhas têm a `seta`. */
  seta?: boolean;
};

/** O cabeçalho das colunas da `Lista`: vai como primeira filha, com os nomes alinhados às `colunas` das linhas. */
export function CabecaDaLista({ titulo, colunas, marcar, icone, direita, seta, className, ...resto }: CabecaDaListaProps) {
  return (
    <div className={cn("db-line db-list__head", className)} {...resto}>
      {marcar && (
        <span className="db-check db-line__check invisible" aria-hidden>
          <input type="checkbox" tabIndex={-1} disabled />
        </span>
      )}
      {icone !== undefined && (
        <span className="invisible flex flex-none" aria-hidden>
          {icone}
        </span>
      )}
      <span className="db-line__main">{titulo}</span>
      {colunas?.map((c, i) => (
        <span
          key={i}
          className={cn("db-line__col", c.numero && "db-num", c.esconderNoCelular && "db-line__col--hide")}
          style={c.largura !== undefined ? ({ "--largura": typeof c.largura === "number" ? `${c.largura}px` : c.largura } as CSSProperties) : undefined}
        >
          {c.conteudo}
        </span>
      ))}
      {direita !== undefined && (
        <span className="invisible flex flex-none" aria-hidden>
          {direita}
        </span>
      )}
      {seta && <ChevronRight aria-hidden className="invisible" />}
    </div>
  );
}

export type GrupoDaListaProps = Omit<ComponentProps<"div">, "children"> & {
  rotulo: ReactNode;
  /** Quantas linhas o grupo tem. */
  contagem?: number;
};

/** O título de um grupo de linhas, dentro da `Lista`. */
export function GrupoDaLista({ rotulo, contagem, className, ...resto }: GrupoDaListaProps) {
  return (
    <div className={cn("db-list__group db-label", className)} {...resto}>
      {rotulo}
      {contagem !== undefined && <span className="db-count">{contagem}</span>}
    </div>
  );
}

export type GrupoRecolhivelProps = Omit<ComponentProps<"details">, "title" | "open"> & {
  rotulo: ReactNode;
  /** Com `total`: quantas linhas do grupo estão feitas (o anel e o "3 de 5"). */
  feitos?: number;
  total?: number;
  /** O lado direito do cabeçalho, no lugar do "feitos de total". */
  direita?: ReactNode;
  /** Começa aberto (padrão); com o `aoMudar`, é o estado (controlado). */
  aberto?: boolean;
  aoMudar?: (aberto: boolean) => void;
};

/** Um grupo de linhas em cartão, que abre e fecha pelo cabeçalho (a área dos itens de uma tarefa): seta, anel de
 * progresso, rótulo e "feitos de total". Os filhos são `Linha`, separadas por fio. Vai solto, fora da `Lista`. */
export function GrupoRecolhivel({ rotulo, feitos, total, direita, aberto = true, aoMudar, onToggle, className, children, ...resto }: GrupoRecolhivelProps) {
  const temProgresso = total !== undefined && total > 0;
  return (
    <details
      open={aberto}
      className={cn("db-lgrupo", className)}
      onToggle={(e) => {
        onToggle?.(e);
        if (e.currentTarget.open !== aberto) aoMudar?.(e.currentTarget.open);
      }}
      {...resto}
    >
      <summary>
        <ChevronRight aria-hidden />
        {temProgresso && <Anel tamanho="p" valor={(100 * (feitos ?? 0)) / total} aria-label={`${feitos ?? 0} de ${total} feitos`} />}
        <span className="db-lgrupo__rotulo">{rotulo}</span>
        {direita ?? (temProgresso && <span className="db-lgrupo__conta">{feitos ?? 0} de {total}</span>)}
      </summary>
      <div className="db-list db-list--divided">{children}</div>
    </details>
  );
}

/** O grupo de blocos que abrem e fecham. Dentro vão os `ItemRecolhivel`. */
export function Recolhivel({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-accordion", className)} {...resto} />;
}

export type ItemRecolhivelProps = Omit<ComponentProps<"details">, "title" | "open"> & {
  titulo: ReactNode;
  /** O lado direito do título: um total, um selo. */
  direita?: ReactNode;
  /** Começa aberto; com o `aoMudar`, é o estado (controlado). */
  aberto?: boolean;
  /** Avisa que o bloco abriu ou fechou. */
  aoMudar?: (aberto: boolean) => void;
};

/** Um bloco recolhível, no `<details>` nativo (teclado e leitor de tela já vêm). */
export function ItemRecolhivel({ titulo, direita, aberto, aoMudar, onToggle, children, ...resto }: ItemRecolhivelProps) {
  return (
    <details
      open={aberto}
      onToggle={(e) => {
        onToggle?.(e);
        // O toggle também dispara quando o `aberto` muda por fora: só avisa a mudança de quem clicou.
        if (e.currentTarget.open !== !!aberto) aoMudar?.(e.currentTarget.open);
      }}
      {...resto}
    >
      <summary>
        <ChevronRight aria-hidden />
        <span className="min-w-0 flex-1">{titulo}</span>
        {direita}
      </summary>
      <div>{children}</div>
    </details>
  );
}

export type Par = {
  rotulo: ReactNode;
  valor?: ReactNode;
  /** O valor em várias partes (o código e a descrição, o número e o "desde"), separadas por ponto; as vazias saem. */
  partes?: ReactNode[];
  /** A explicação do rótulo, num ⓘ ao lado dele. */
  dica?: ReactNode;
  /** A ação da linha (um `Botao tipo="link"`: Gerar, Trocar), no fim do valor. */
  acao?: ReactNode;
  /** Com `colunas`, ocupa a linha toda. */
  largo?: boolean;
};

export type ParesProps = Omit<ComponentProps<"dl">, "children"> & {
  itens: Par[];
  /** Em colunas, com o rótulo em cima do valor. Sem ela, rótulo e valor lado a lado. */
  colunas?: 1 | 2 | 3 | 4;
  /** O que sai no valor vazio, no lugar do "não informado" (o vazio do produto, como "—"). */
  vazio?: ReactNode;
};

/** Os dados de um registro em pares de rótulo e valor. Valor vazio sai como "não informado" (ou o `vazio`). */
export function Pares({ itens, colunas, vazio: semValor = "não informado", className, style, ...resto }: ParesProps) {
  return (
    <dl className={cn("db-pairs", colunas && "db-pairs--cols", className)} style={colunas ? ({ "--colunas": colunas, ...style } as CSSProperties) : style} {...resto}>
      {itens.map(({ rotulo, valor, partes, dica, acao, largo }, i) => {
        const cheias = partes?.filter((p) => p !== false && !vazioDoPar(p));
        const conteudo = cheias?.length
          ? cheias.map((p, j) => (
              <span key={j} className="db-pairs__parte">
                {p}
              </span>
            ))
          : valor;
        const vazio = vazioDoPar(conteudo);
        const texto = vazio ? <span className="db-faint">{semValor}</span> : conteudo;
        return (
          <div key={i} className={colunas ? cn("db-pairs__item", largo && "db-pairs__item--wide") : "contents"}>
            <dt className={dica !== undefined ? "db-pairs__rotulo" : undefined}>
              {rotulo}
              {dica !== undefined && (
                <Dica texto={dica}>
                  <button type="button" className="db-pairs__dica" aria-label={typeof rotulo === "string" ? `O que é: ${rotulo}` : "O que é"}>
                    <Info aria-hidden />
                  </button>
                </Dica>
              )}
            </dt>
            {acao !== undefined || cheias?.length ? (
              <dd className="db-pairs__valor">
                {texto}
                {acao !== undefined && <span className="db-pairs__acao">{acao}</span>}
              </dd>
            ) : (
              <dd className={vazio ? "db-faint" : undefined}>{vazio ? semValor : valor}</dd>
            )}
          </div>
        );
      })}
    </dl>
  );
}

const vazioDoPar = (v: ReactNode) => v === undefined || v === null || v === "";

export type DeParaProps = Omit<ComponentProps<"span">, "children"> & { de: ReactNode; para: ReactNode };

/** O valor antigo riscado e o novo: o que uma mudança trocou. */
export function DePara({ de, para, className, ...resto }: DeParaProps) {
  return (
    <span className={cn("db-depara db-sm", className)} {...resto}>
      <span className="sr-only">de </span>
      <s>{de}</s>
      <ArrowRight aria-hidden />
      <span className="sr-only">para </span>
      <b>{para}</b>
    </span>
  );
}

export type DeParaEmCaixasProps = Omit<ComponentProps<"div">, "children"> & {
  de: ReactNode;
  para: ReactNode;
  /** O rótulo de cada caixa ("No ERP hoje", "Proposto"). */
  rotuloDe?: ReactNode;
  rotuloPara?: ReactNode;
  /** A linha pequena embaixo de cada valor. */
  apoioDe?: ReactNode;
  apoioPara?: ReactNode;
  /** Não há valor certo a propor: o "para" sai sem tinta e tracejado, e o "de" sem o risco. */
  conferir?: boolean;
  /** Os valores são código (CST, alíquota, versão): saem na fonte de código. */
  codigo?: boolean;
  /** `p` cabe na linha de uma lista. */
  tamanho?: "p" | "m";
};

/** O que é hoje e o que passa a ser, lado a lado, só o "para" tingido. O de linha (riscado → novo) é o `DePara`. */
export function DeParaEmCaixas({ de, para, rotuloDe = "De", rotuloPara = "Para", apoioDe, apoioPara, conferir, codigo, tamanho = "m", className, ...resto }: DeParaEmCaixasProps) {
  return (
    <div className={cn("db-dp", tamanho === "p" && "db-dp--p", codigo && "db-dp--codigo", className)} {...resto}>
      <div className="db-dp__caixa">
        <span className="db-label">{rotuloDe}</span>
        <span className="db-dp__valor">{conferir ? de : <s>{de}</s>}</span>
        {apoioDe !== undefined && <span className="db-dp__apoio">{apoioDe}</span>}
      </div>
      <ArrowRight aria-hidden />
      <div className={cn("db-dp__caixa", conferir ? "db-dp__caixa--conferir" : "db-dp__caixa--para")}>
        <span className="db-label">{rotuloPara}</span>
        <span className="db-dp__valor">{para}</span>
        {apoioPara !== undefined && <span className="db-dp__apoio">{apoioPara}</span>}
      </div>
    </div>
  );
}
