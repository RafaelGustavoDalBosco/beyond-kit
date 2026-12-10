import { CircleAlert, Minus, Plus, X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";

import { cn } from "../lib/cn";
import { Dica } from "../sobreposicoes/dica";
import { useCampo, useGrupoDoCampo } from "./campo";
import { juntarRefs } from "./refs";

/* ---------- caixa ---------- */

export type CaixaProps = Omit<ComponentProps<"input">, "type"> & {
  /** A linha menor embaixo do rótulo. */
  apoio?: ReactNode;
  /** Nem marcada nem vazia: parte dos itens está marcada. */
  indeterminado?: boolean;
};

/** A caixa de seleção; o filho é o rótulo. O `className` vai no rótulo; o resto, no checkbox nativo. */
export function Caixa({ apoio, indeterminado = false, className, children, ref, ...resto }: CaixaProps) {
  const no = useRef<HTMLInputElement>(null);
  // `indeterminate` só existe como propriedade do nó, não como atributo.
  useEffect(() => {
    if (no.current) no.current.indeterminate = indeterminado;
  }, [indeterminado]);
  return (
    <label className={cn("db-check", className)}>
      <input type="checkbox" ref={juntarRefs(no, ref)} {...resto} />
      <span className={resto.disabled ? "db-faint" : undefined}>
        {children}
        {apoio != null && <small>{apoio}</small>}
      </span>
    </label>
  );
}

export type GrupoDeCaixasProps = ComponentProps<"div"> & {
  /** O nome do grupo, no lugar do rótulo de um `Campo`. */
  rotulo: ReactNode;
  /** `true` escreve "opcional" ao lado do rótulo; um texto escreve o texto. */
  opcional?: boolean | string;
  ajuda?: ReactNode;
  /** A frase da falha: toma o lugar da ajuda. */
  erro?: ReactNode;
  /** Ocupa a linha toda da `GradeDeFormulario`. */
  largo?: boolean;
};

/** Várias `Caixa` sob um rótulo, com o desenho de um `Campo` e sem o fio da `SecaoDeFormulario`. Os filhos são as caixas. */
export function GrupoDeCaixas({ rotulo, opcional, ajuda, erro, largo, className, children, ...resto }: GrupoDeCaixasProps) {
  const id = useId();
  const temErro = erro != null && erro !== false && erro !== "";
  const apoio = temErro ? erro : ajuda;
  const apoioId = apoio ? `${id}-apoio` : undefined;
  return (
    <div role="group" aria-labelledby={`${id}-rotulo`} aria-describedby={apoioId} className={cn("db-field db-caixas", temErro && "is-error", largo && "is-wide", className)} {...resto}>
      <span id={`${id}-rotulo`} className="db-fieldlabel">
        {rotulo}
        {opcional ? <em>{opcional === true ? "opcional" : opcional}</em> : null}
      </span>
      <div className="db-caixas__lista">{children}</div>
      {apoio ? (
        <span id={apoioId} className="db-hint" role={temErro ? "alert" : undefined}>
          {temErro && <CircleAlert aria-hidden />}
          {apoio}
        </span>
      ) : null}
    </div>
  );
}

/* ---------- alternativas ---------- */

type ContextoDasAlternativas = { nome: string; valor: string | undefined; escolher: (valor: string) => void; desativado: boolean | undefined };

const Grupo = createContext<ContextoDasAlternativas | null>(null);

export type AlternativasProps<T extends string = string> = Omit<ComponentProps<"div">, "defaultValue" | "onChange"> & {
  valor?: T;
  valorInicial?: T;
  aoMudar?: (valor: T) => void;
  /** O `name` dos radios, para o formulário nativo. */
  nome?: string;
  desativado?: boolean;
};

/** O grupo de escolha única; os filhos são `Alternativa` ou `CartaoDeOpcao`. Empilha por padrão. */
export function Alternativas<T extends string = string>({ valor, valorInicial, aoMudar, nome, desativado, className, children, ...resto }: AlternativasProps<T>) {
  const [interno, setInterno] = useState<T | undefined>(valorInicial);
  const nomeGerado = useId();
  const doCampo = useGrupoDoCampo();
  const escolher = (novo: string) => {
    setInterno(novo as T);
    aoMudar?.(novo as T);
  };
  return (
    <div role="radiogroup" className={cn("db-stack", className)} {...doCampo} {...resto}>
      <Grupo value={{ nome: nome ?? nomeGerado, valor: valor ?? interno, escolher, desativado }}>{children}</Grupo>
    </div>
  );
}

/** O que o grupo manda no radio. Fora de um grupo, o radio segue as props nativas dele. */
function useAlternativa(valor: string, disabled: boolean | undefined) {
  const grupo = useContext(Grupo);
  if (!grupo) return { value: valor, disabled };
  return { value: valor, name: grupo.nome, checked: grupo.valor === valor, disabled: disabled || grupo.desativado, onChange: () => grupo.escolher(valor) };
}

export type AlternativaProps = Omit<ComponentProps<"input">, "type" | "value"> & {
  valor: string;
  apoio?: ReactNode;
};

/** Uma opção das `Alternativas`; o filho é o rótulo. */
export function Alternativa({ valor, apoio, className, children, disabled, ...resto }: AlternativaProps) {
  const ligacao = useAlternativa(valor, disabled);
  return (
    <label className={cn("db-radio", className)}>
      <input type="radio" {...resto} {...ligacao} />
      <span className={ligacao.disabled ? "db-faint" : undefined}>
        {children}
        {apoio != null && <small>{apoio}</small>}
      </span>
    </label>
  );
}

export type CartaoDeOpcaoProps = Omit<ComponentProps<"input">, "type" | "value"> & {
  valor: string;
  titulo: ReactNode;
  /** A explicação embaixo do título. */
  descricao?: ReactNode;
};

/** Uma opção das `Alternativas` em cartão, para a escolha que pede explicação. */
export function CartaoDeOpcao({ valor, titulo, descricao, className, disabled, ...resto }: CartaoDeOpcaoProps) {
  const ligacao = useAlternativa(valor, disabled);
  return (
    <label className={cn("db-optcard", className)}>
      <span className="db-radio">
        <input type="radio" {...resto} {...ligacao} />
      </span>
      <span>
        <b>{titulo}</b>
        {descricao != null && (
          <>
            <br />
            <span className="db-small db-muted">{descricao}</span>
          </>
        )}
      </span>
    </label>
  );
}

/* ---------- interruptor ---------- */

export type InterruptorProps = Omit<ComponentProps<"input">, "type">;

/** Liga e desliga, valendo na hora; o filho é o rótulo. O `className` vai no rótulo; o resto, no checkbox nativo. */
export function Interruptor({ className, children, ...resto }: InterruptorProps) {
  return (
    <label className={cn("db-switch", className)}>
      <input type="checkbox" role="switch" {...resto} />
      <span>{children}</span>
    </label>
  );
}

/* ---------- segmentado ---------- */

export type OpcaoDoSegmentado<T extends string | number> = {
  valor: T;
  rotulo: ReactNode;
  icone?: ReactNode;
  desativado?: boolean;
  /** O número ao lado do rótulo (Abertos 17); na opção escolhida, na cor da ação. */
  contagem?: number;
  /** A dica da opção, no foco e ao passar o mouse. Na opção `desativado`, diz por que ela está travada. */
  dica?: ReactNode;
};

export type SegmentadoProps<T extends string | number> = Omit<ComponentProps<"div">, "children" | "onChange"> & {
  opcoes: readonly OpcaoDoSegmentado<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
};

/** Troca de visão entre poucas opções (Lista, Quadro, Agenda). As setas andam entre elas. */
export function Segmentado<T extends string | number>({ opcoes, valor, aoMudar, className, onKeyDown, ...resto }: SegmentadoProps<T>) {
  const doCampo = useGrupoDoCampo();

  function teclar(evento: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(evento);
    const passo = evento.key === "ArrowRight" || evento.key === "ArrowDown" ? 1 : evento.key === "ArrowLeft" || evento.key === "ArrowUp" ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const livres = opcoes.filter((opcao) => !opcao.desativado);
    const atual = livres.findIndex((opcao) => opcao.valor === valor);
    const proxima = livres[(atual + passo + livres.length) % livres.length];
    if (!proxima) return;
    aoMudar(proxima.valor);
    evento.currentTarget.querySelectorAll("button")[opcoes.indexOf(proxima)]?.focus();
  }

  return (
    <div role="radiogroup" className={cn("db-seg", className)} {...doCampo} {...resto} onKeyDown={teclar}>
      {opcoes.map((opcao) => {
        const ligada = opcao.valor === valor;
        // Travada com dica: `aria-disabled` no lugar do `disabled`, que não recebe o ponteiro e esconderia a dica.
        const travadaComDica = opcao.desativado && opcao.dica != null;
        const botao = (
          <button
            key={opcao.valor}
            type="button"
            role="radio"
            aria-checked={ligada}
            tabIndex={ligada ? 0 : -1}
            disabled={opcao.desativado && !travadaComDica}
            aria-disabled={travadaComDica || undefined}
            className={ligada ? "is-on" : undefined}
            onClick={() => {
              if (!opcao.desativado) aoMudar(opcao.valor);
            }}
          >
            {opcao.icone}
            {opcao.rotulo}
            {opcao.contagem !== undefined && <span className="db-count">{opcao.contagem}</span>}
          </button>
        );
        return opcao.dica == null ? botao : <Dica key={opcao.valor} texto={opcao.dica}>{botao}</Dica>;
      })}
    </div>
  );
}

/* ---------- pilula ---------- */

export type PilulaProps = Omit<ComponentProps<"button">, "type"> & {
  ligada?: boolean;
  aoMudar?: (ligada: boolean) => void;
  /** O número ao lado do texto. */
  contagem?: number;
  /** A pílula que abre a escolha de mais um filtro ("+ Filtro"): tracejada, não liga nem desliga. */
  tracejada?: boolean;
  /** O filtro aplicado que se tira: desenha o X e o clique na pílula chama isto, no lugar do `aoMudar`. */
  aoTirar?: () => void;
  /** `p` (32px, o padrão) ou `pp` (28px, texto 12,5px), para dentro de caixa flutuante. */
  tamanho?: "pp" | "p";
};

/** O filtro que liga e desliga. */
export function Pilula({ ligada = false, aoMudar, contagem, tracejada, aoTirar, tamanho = "p", className, onClick, children, ...resto }: PilulaProps) {
  function clicar(evento: MouseEvent<HTMLButtonElement>) {
    onClick?.(evento);
    if (aoTirar) aoTirar();
    else aoMudar?.(!ligada);
  }
  return (
    <button type="button" className={cn("db-chip", ligada && "is-on", tracejada && "db-chip--dashed", tamanho === "pp" && "db-chip--xs", className)} aria-pressed={tracejada ? undefined : ligada} {...resto} onClick={clicar}>
      {tracejada && <Plus aria-hidden />}
      {children}
      {contagem != null && <span>{contagem.toLocaleString("pt-BR")}</span>}
      {aoTirar && <X className="db-chip__x" role="img" aria-label="Tirar o filtro" />}
    </button>
  );
}

/* ---------- passador ---------- */

export type PassadorProps = Omit<ComponentProps<"span">, "children" | "onChange"> & {
  valor?: number;
  valorInicial?: number;
  aoMudar?: (valor: number) => void;
  minimo?: number;
  maximo?: number;
  passo?: number;
  desativado?: boolean;
};

/** Um número pequeno com menos e mais (parcelas, quantidade). Fora de um `Campo`, passe `aria-label`. */
export function Passador({ valor, valorInicial = 0, aoMudar, minimo, maximo, passo = 1, desativado, className, ...resto }: PassadorProps) {
  const [interno, setInterno] = useState(valorInicial);
  const doCampo = useGrupoDoCampo();
  const atual = valor ?? interno;
  const ir = (novo: number) => {
    setInterno(novo);
    aoMudar?.(novo);
  };
  return (
    <span role="group" className={cn("db-stepper", className)} {...doCampo} {...resto}>
      <button type="button" aria-label="Menos" disabled={desativado || (minimo != null && atual - passo < minimo)} onClick={() => ir(atual - passo)}>
        <Minus aria-hidden />
      </button>
      <output aria-live="polite">{atual}</output>
      <button type="button" aria-label="Mais" disabled={desativado || (maximo != null && atual + passo > maximo)} onClick={() => ir(atual + passo)}>
        <Plus aria-hidden />
      </button>
    </span>
  );
}

/* ---------- deslizante ---------- */

export type DeslizanteProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> & {
  valor?: number;
  valorInicial?: number;
  aoMudar?: (valor: number) => void;
  /** Padrão 0. */
  minimo?: number;
  /** Padrão 100. */
  maximo?: number;
  passo?: number;
};

/** O controle deslizante (range): escolhe um número numa faixa arrastando. A parte até o valor sai na cor da ação. Fora de um `Campo`, passe `aria-label`. */
export function Deslizante({ valor, valorInicial, aoMudar, minimo = 0, maximo = 100, passo = 1, className, style, ...resto }: DeslizanteProps) {
  const [interno, setInterno] = useState(valorInicial ?? minimo);
  const ligacao = useCampo(resto);
  const atual = valor ?? interno;
  const parte = maximo > minimo ? ((atual - minimo) / (maximo - minimo)) * 100 : 0;
  return (
    <input
      type="range"
      className={cn("db-range", className)}
      min={minimo}
      max={maximo}
      step={passo}
      value={atual}
      style={{ "--db-range-parte": `${parte}%`, ...style } as CSSProperties}
      {...resto}
      {...ligacao}
      onChange={(evento) => {
        const novo = Number(evento.target.value);
        setInterno(novo);
        aoMudar?.(novo);
      }}
    />
  );
}
