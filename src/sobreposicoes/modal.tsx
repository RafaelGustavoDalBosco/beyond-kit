import { ArrowLeft, ChevronDown, ChevronRight, ChevronUp, Maximize2, Minimize2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { createContext, Fragment, useContext, useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";

const TAMANHO = { p: "db-modal--sm", m: "", g: "db-modal--lg", xg: "db-modal--xl", xxg: "db-modal--xxl", cheio: "db-modal--cheio" } as const;

export type TamanhoDoModal = keyof typeof TAMANHO;

export type ModalProps = Omit<ComponentProps<typeof Dialog.Content>, "title"> & {
  aberto: boolean;
  /** Esc, clique fora e o X chamam aqui. */
  aoFechar: () => void;
  tamanho?: TamanhoDoModal;
  /** O nome do modal para o leitor de tela, quando não há `CabecaDoModal` (o detalhe com `BarraDaPilha`). */
  rotulo?: string;
  /** Altura fixa (a da tela, até 820px): o corpo não cresce com o conteúdo; quem rola são as partes dele (`CorpoDoModal abas`). */
  alto?: boolean;
  /** Põe o botão de maximizar (ao lado do X, na `BarraDaPilha` ou na `CabecaDoModal`): alterna o tamanho com a tela cheia. */
  maximizavel?: boolean;
  /** Preso (enquanto grava): nem o Esc, nem o clique fora, nem o X fecham, e o X fica desligado. */
  preso?: boolean;
};

// O modal de agora está preso: o X fica desligado.
const PresoContexto = createContext(false);

type Maximizar = { maximizado: boolean; alternar: () => void };

// O estado do maximizar do modal de agora; a barra ou a cabeça desenham o botão.
const MaximizarContexto = createContext<Maximizar | null>(null);

/** O botão de maximizar do modal `maximizavel`; fora dele não desenha nada. A `BarraDaPilha` e a `CabecaDoModal` já o põem. */
export function MaximizarModal({ className, ...resto }: Omit<ComponentProps<typeof Botao>, "onClick">) {
  const contexto = useContext(MaximizarContexto);
  if (!contexto) return null;
  const rotulo = contexto.maximizado ? "Restaurar" : "Maximizar";
  return (
    <Botao tipo="fantasma" tamanho="p" soIcone aria-label={rotulo} aria-pressed={contexto.maximizado} className={cn("db-sm db-modal__max", className)} onClick={contexto.alternar} {...resto}>
      {contexto.maximizado ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
    </Botao>
  );
}

/**
 * O modal do kit: o mesmo para formulário e para detalhe. O que abre de dentro
 * de um detalhe entra na pilha do mesmo modal (`BarraDaPilha`), nunca outro modal por cima.
 */
export function Modal({ aberto, aoFechar, tamanho = "m", rotulo, alto, maximizavel, preso, className, children, ...resto }: ModalProps) {
  const [maximizado, setMaximizado] = useState(false);
  // Cada abertura começa no tamanho pedido.
  useEffect(() => {
    if (!aberto) setMaximizado(false);
  }, [aberto]);
  const cheio = maximizavel && maximizado;
  const maximizar = maximizavel ? { maximizado, alternar: () => setMaximizado((m) => !m) } : null;
  return (
    <Dialog.Root open={aberto} onOpenChange={(abrir) => !abrir && !preso && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="db-veu">
          <Dialog.Content aria-describedby={undefined} aria-busy={preso || undefined} className={cn("db-modal", cheio ? TAMANHO.cheio : TAMANHO[tamanho], alto && "db-modal--alto", className)} {...resto}>
            {rotulo && <Dialog.Title className="sr-only">{rotulo}</Dialog.Title>}
            <PresoContexto.Provider value={!!preso}>
              <MaximizarContexto.Provider value={maximizar}>{children}</MaximizarContexto.Provider>
            </PresoContexto.Provider>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** O X das sobreposições (modal, gaveta): fecha o `Dialog` em volta. */
export function FecharSobreposicao({ className, disabled, ...resto }: ComponentProps<typeof Botao>) {
  const preso = useContext(PresoContexto);
  return (
    <Dialog.Close asChild>
      <Botao tipo="fantasma" tamanho="p" soIcone aria-label="Fechar" className={cn("db-sm", className)} disabled={disabled || preso} {...resto}>
        <X aria-hidden />
      </Botao>
    </Dialog.Close>
  );
}

export type CabecaDoModalProps = Omit<ComponentProps<"div">, "title"> & {
  /** O ícone na caixa, à esquerda do título. */
  icone?: ReactNode;
  titulo: ReactNode;
  /** A linha menor embaixo do título. */
  apoio?: ReactNode;
  /** A linha pequena acima do título (de onde o registro vem: o projeto, o cliente). */
  contexto?: ReactNode;
  /** Botões em ícone ao lado do X (renomear, compartilhar, abrir em página). */
  acoes?: ReactNode;
};

/** Ícone, título, apoio e o X (e o maximizar, no modal `maximizavel`). Depois de uma `BarraDaPilha` o X e o maximizar
 * somem: os dois são os da barra. */
export function CabecaDoModal({ icone, titulo, apoio, contexto, acoes, className, ...resto }: CabecaDoModalProps) {
  return (
    <div className={cn("db-modal__head", className)} {...resto}>
      {icone && (
        <span className="db-iconbox db-iconbox--brand" aria-hidden>
          {icone}
        </span>
      )}
      <div>
        {contexto && <div className="db-label">{contexto}</div>}
        <Dialog.Title className="db-h2">{titulo}</Dialog.Title>
        {apoio && <div className="db-small db-muted">{apoio}</div>}
      </div>
      {acoes && <span className="db-modal__acoes">{acoes}</span>}
      <MaximizarModal />
      <FecharSobreposicao className="db-modal__close" />
    </div>
  );
}

export type CorpoDoModalProps = ComponentProps<"div"> & {
  /** O corpo é um `Abas` que ocupa o modal inteiro: a lista de abas fica parada e só o painel aberto rola. */
  abas?: boolean;
};

/** O miolo; rola sozinho quando o conteúdo passa da altura da tela, sem a rolagem vazar para a página. */
export function CorpoDoModal({ abas, className, ...resto }: CorpoDoModalProps) {
  return <div className={cn("db-modal__body", abas && "db-modal__body--abas", className)} {...resto} />;
}

export type PeDoModalProps = ComponentProps<"div"> & {
  /** O texto à esquerda (um resumo, os atalhos). */
  apoio?: ReactNode;
};

/** As ações à direita, a principal por último. */
export function PeDoModal({ apoio, className, children, ...resto }: PeDoModalProps) {
  return (
    <div className={cn("db-modal__foot", className)} {...resto}>
      {apoio && <span className="db-grow db-small db-muted">{apoio}</span>}
      {children}
    </div>
  );
}

function digitando(alvo: EventTarget | null) {
  return alvo instanceof HTMLElement && (alvo.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(alvo.tagName));
}

// Há um diálogo aberto por cima do da barra (a confirmação, um modal de ação): o J/K é dele, não da barra.
function cobertaPorOutroDialogo(barra: HTMLElement | null) {
  const dialogos = document.querySelectorAll('[role="dialog"], [role="alertdialog"]');
  const topo = dialogos[dialogos.length - 1];
  return !!topo && topo !== barra?.closest('[role="dialog"], [role="alertdialog"]');
}

const milhar = (n: number) => n.toLocaleString("pt-BR");

/** Os nomes do tipo do registro nos botões e na posição ("Nota anterior", "Próxima nota", "nota"). */
export type NomesDaPilha = {
  /** O rótulo do botão de anterior (padrão "Anterior"). */
  anterior?: string;
  /** O rótulo do botão de próxima (padrão "Próxima"). */
  proxima?: string;
  /** O nome que o leitor de tela ouve antes do "N de M" ("nota 3 de 1.234"). */
  posicao?: string;
};

export type BarraDaPilhaProps = ComponentProps<"div"> & {
  /** O caminho até a ficha de agora; a última é a aberta. */
  trilha: ReactNode[];
  /** Com ele, aparece a seta de voltar uma ficha da pilha. */
  aoVoltar?: () => void;
  /** Com ele, os níveis de antes da trilha viram botões que saltam direto para aquele nível (0 é o primeiro). */
  aoIrPara?: (nivel: number) => void;
  /** Os nomes do tipo do registro nos botões de anterior e próxima e na posição. */
  nomes?: NomesDaPilha;
  /** O "N de M" dentro da lista de onde a ficha veio. */
  posicao?: number;
  total?: number;
  /** A ficha anterior da lista (tecla K). */
  aoAnterior?: () => void;
  /** A próxima ficha da lista (tecla J). */
  aoProxima?: () => void;
};

/** A barra do detalhe com pilha: trilha, "N de M", anterior, próxima e o X. Botões extras vão nos filhos. */
export function BarraDaPilha({ trilha, aoVoltar, aoIrPara, nomes, posicao, total, aoAnterior, aoProxima, className, children, ...resto }: BarraDaPilhaProps) {
  const barra = useRef<HTMLDivElement>(null);
  // Os atalhos leem sempre os callbacks de agora, sem religar o ouvinte a cada desenho.
  const atalhos = useRef({ aoAnterior, aoProxima });
  atalhos.current = { aoAnterior, aoProxima };
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || digitando(e.target) || cobertaPorOutroDialogo(barra.current)) return;
      const tecla = e.key.toLowerCase();
      const acao = tecla === "j" ? atalhos.current.aoProxima : tecla === "k" ? atalhos.current.aoAnterior : undefined;
      if (!acao) return;
      e.preventDefault();
      acao();
    }
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, []);

  return (
    <div ref={barra} className={cn("db-modal__nav", className)} {...resto}>
      {aoVoltar && (
        <Botao tipo="fantasma" tamanho="p" soIcone className="db-sm" aria-label="Voltar" onClick={aoVoltar}>
          <ArrowLeft aria-hidden />
        </Botao>
      )}
      <nav className="db-crumbs" aria-label="Caminho">
        {trilha.map((parte, i) => (
          <Fragment key={i}>
            {i > 0 && <ChevronRight aria-hidden />}
            {i === trilha.length - 1 ? (
              <b aria-current="page">{parte}</b>
            ) : aoIrPara ? (
              <button type="button" className="db-crumbs__salto" onClick={() => aoIrPara(i)}>
                {parte}
              </button>
            ) : (
              <span>{parte}</span>
            )}
          </Fragment>
        ))}
      </nav>
      <span className="db-grow" />
      {posicao !== undefined && total !== undefined && (
        <span>
          {nomes?.posicao && <span className="sr-only">{nomes.posicao} </span>}
          {milhar(posicao)} de {milhar(total)}
        </span>
      )}
      {(aoAnterior || aoProxima) && (
        <>
          <Botao tipo="fantasma" tamanho="p" soIcone className="db-sm" aria-label={nomes?.anterior ?? "Anterior"} aria-keyshortcuts="K" disabled={!aoAnterior} onClick={aoAnterior}>
            <ChevronUp aria-hidden />
          </Botao>
          <Botao tipo="fantasma" tamanho="p" soIcone className="db-sm" aria-label={nomes?.proxima ?? "Próxima"} aria-keyshortcuts="J" disabled={!aoProxima} onClick={aoProxima}>
            <ChevronDown aria-hidden />
          </Botao>
        </>
      )}
      {children}
      <MaximizarModal />
      <FecharSobreposicao />
    </div>
  );
}
