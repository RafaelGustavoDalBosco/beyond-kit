// Os dois deslizes (KIT-62, 08/12/2026, Rafael). O de entrar é a pílula na cor do produto que estica atrás do dedo:
// arrastar até 92% do curso, clicar ou o Enter entram (login não é assinatura). O de assinar é a caneta sobre a linha
// tracejada, que deixa o traço: só o gesto de uma pessoa assina (isTrusted do começo ao fim, 94% da linha, ou as setas
// e o End no teclado), nunca o clique nem o Enter. Nos dois, o Enviando mostra o ícone do app vivo (`IconeDoApp`)
// quando o produto passa o `icone`. A fase vem do produto: ele põe `fase="enviando"` já no `aoEntrar`/`aoAssinar`,
// senão a pílula volta ao começo. O desenho mora em estilo/icone-e-deslizes.css (classes db-deslize-*).

import { ArrowRight, Check, LoaderCircle, Lock, PenLine, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";

import { cn } from "../lib/cn";
import { IconeDoApp, useIconeDoApp } from "../retorno/icone-do-app";

/** Quanto do curso o gesto precisa andar para valer. */
const FIM_DO_ENTRAR = 0.92;
const FIM_DO_ASSINAR = 0.94;
/** Por quanto tempo depois de soltar um arraste o clique que sobra dele é ignorado. */
const SOBRA_DO_ARRASTE_MS = 350;
/** Por quanto tempo a recusa fica vermelha no trilho antes de o deslize voltar ao começo. */
const RECUSA_MS = 1500;
/** O quanto o dedo anda antes de contar como arraste (e não toque). */
const MOVIMENTO_MINIMO = 4;
/** As medidas do desenho (em px), as mesmas do CSS: a pílula fechada e a folga dela no trilho; o curso da caneta. */
const PILULA = 48;
const FOLGA = 4;
const MARGEM_DA_LINHA = 32;
const CANETA = 40;

export type FaseDoDeslize = "pronto" | "enviando" | "confirmado" | "recusado";

/** O arraste em curso, em px da tela (dentro de algo em escala, o ponteiro anda em px da tela). */
type Arraste = { pegou: number; origem: number; curso: number; moveu: boolean; avanco: number; humano: boolean };

/** A escala da tela sobre o desenho (1 fora de transformação). */
function escalaDe(el: HTMLElement) {
  return el.offsetWidth > 0 ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1;
}

const limitado = (v: number) => Math.min(1, Math.max(0, v));

export type DeslizeDeEntrarProps = {
  /** Chamado pelo arraste até 92%, pelo clique e pelo Enter. Sem ele, a pílula é o botão de envio do formulário em
   * volta: o gesto envia o formulário, e o Enter nos campos também. */
  aoEntrar?: () => void;
  /** A fase que o produto controla; `pronto` sem ela. */
  fase?: FaseDoDeslize;
  /** A frase da recusa, no trilho vermelho ("E-mail ou senha incorretos."). */
  recusa?: string;
  /** O `<svg>` do ícone do produto, com as partes marcadas: no Enviando ele anima (`IconeDoApp` vivo) na ponta da
   * pílula clara. Sem ele, o Enviando é a pílula cheia com o giro. */
  icone?: ReactNode;
  rotulo?: string;
  rotuloEnviando?: string;
  rotuloConfirmado?: string;
  className?: string;
};

/**
 * Deslize para entrar: a pílula estica atrás do dedo e, a 92% do curso, entra; o clique e o Enter também entram. O
 * arraste parte de onde a pílula está (pega no meio da volta, para ali e segue dali), e o clique que sobra de um
 * arraste é ignorado por janela de tempo (350 ms), nunca por marca armada. Enviando: o ícone do app anima;
 * confirmado: verde; recusado: vermelho com a frase no trilho, sacode e volta ao começo em 1,5 s.
 */
export function DeslizeDeEntrar({
  aoEntrar,
  fase = "pronto",
  recusa,
  icone,
  rotulo = "Deslize para entrar",
  rotuloEnviando = "Entrando…",
  rotuloConfirmado = "Acesso confirmado",
  className,
}: DeslizeDeEntrarProps) {
  const trilho = useRef<HTMLDivElement>(null);
  const doApp = useIconeDoApp();
  const pilula = useRef<HTMLButtonElement>(null);
  const arraste = useRef<Arraste | null>(null);
  const fimDoArraste = useRef(0);
  const [avanco, setAvanco] = useState(0);
  const [arrastando, setArrastando] = useState(false);
  const [recolhida, setRecolhida] = useState(false);

  // a fase que vem de fora solta o arraste e põe a pílula no começo; a recusa volta sozinha depois de 1,5 s
  useEffect(() => {
    arraste.current = null;
    setArrastando(false);
    setAvanco(0);
    setRecolhida(false);
    if (fase !== "recusado") return;
    const espera = window.setTimeout(() => setRecolhida(true), RECUSA_MS);
    return () => window.clearTimeout(espera);
  }, [fase]);

  const vista = fase === "pronto" || (fase === "recusado" && recolhida) ? (arrastando ? "arrastando" : "repouso") : fase;
  const livre = vista === "repouso" || vista === "arrastando";
  // na recusa ainda vermelha o arraste espera a volta, mas o clique e o Enter (a senha corrigida) já entram de novo
  const ocupada = vista === "enviando" || vista === "confirmado";

  const voltar = () => {
    setArrastando(false);
    setAvanco(0);
  };

  const entrar = () => {
    if (aoEntrar) aoEntrar();
    else pilula.current?.form?.requestSubmit();
  };

  const aoPegar = (e: PointerEvent<HTMLButtonElement>) => {
    if (!livre || e.button !== 0 || !trilho.current) return;
    const escala = escalaDe(trilho.current);
    const curso = (trilho.current.offsetWidth - PILULA - 2 * FOLGA) * escala;
    if (curso <= 0) return;
    // parte de onde a pílula está na tela: pega no meio da volta, ela para ali e segue dali
    const jaAndou = e.currentTarget.getBoundingClientRect().width - PILULA * escala;
    const inicial = jaAndou > 0.5 ? limitado(jaAndou / curso) : 0;
    arraste.current = { pegou: e.clientX, origem: e.clientX - inicial * curso, curso, moveu: false, avanco: inicial, humano: true };
    if (inicial > 0) {
      setArrastando(true);
      setAvanco(inicial);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const aoArrastar = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arraste.current;
    if (!a) return;
    if (!a.moveu && Math.abs(e.clientX - a.pegou) < MOVIMENTO_MINIMO) return;
    a.moveu = true;
    a.avanco = limitado((e.clientX - a.origem) / a.curso);
    setArrastando(true);
    setAvanco(a.avanco);
  };

  const aoSoltar = () => {
    const a = arraste.current;
    arraste.current = null;
    if (!a) return;
    if (!a.moveu) {
      // toque sem arrastar numa pílula que estava voltando: ela termina a volta (o clique segue e entra)
      if (a.avanco > 0) voltar();
      return;
    }
    fimDoArraste.current = performance.now();
    voltar();
    if (a.avanco >= FIM_DO_ENTRAR) entrar();
  };

  const aoCancelar = () => {
    if (!arraste.current) return;
    arraste.current = null;
    voltar();
  };

  // O clique que o navegador dispara logo depois de soltar um arraste não conta, pela janela de tempo: uma marca que
  // ficasse armada engoliria o Enter seguinte, que também chega como clique na pílula.
  const sobraDeArraste = () => performance.now() - fimDoArraste.current < SOBRA_DO_ARRASTE_MS;
  const aoClicarNaPilula = (e: MouseEvent<HTMLButtonElement>) => {
    if (ocupada || sobraDeArraste()) {
      e.preventDefault();
      return;
    }
    // sem `aoEntrar` a pílula é o submit e o próprio clique envia o formulário
    aoEntrar?.();
  };
  const aoClicarNoTrilho = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button") || ocupada || sobraDeArraste()) return;
    entrar();
  };

  const fraseDaRecusa = recusa || "Não deu para entrar";
  const texto =
    vista === "enviando" ? rotuloEnviando : vista === "confirmado" ? rotuloConfirmado : vista === "recusado" ? fraseDaRecusa : rotulo;
  const iconeVivo = icone ?? doApp;
  const comIcone = vista === "enviando" && Boolean(iconeVivo);
  const Sinal = vista === "confirmado" ? Check : vista === "recusado" ? X : vista === "enviando" ? LoaderCircle : ArrowRight;

  return (
    <div
      ref={trilho}
      className={cn("db-deslize db-deslize--entrar", className)}
      data-fase={vista}
      data-icone={comIcone || undefined}
      style={{ "--avanco": avanco } as CSSProperties}
      onClick={aoClicarNoTrilho}
    >
      <span className="db-deslize-texto" aria-hidden>
        {texto}
      </span>
      <button
        ref={pilula}
        type={aoEntrar ? "button" : "submit"}
        className="db-deslize-pilula"
        aria-label={rotulo}
        aria-disabled={ocupada || undefined}
        onPointerDown={aoPegar}
        onPointerMove={aoArrastar}
        onPointerUp={aoSoltar}
        onPointerCancel={aoCancelar}
        onClick={aoClicarNaPilula}
      >
        <span className="db-deslize-sinal" aria-hidden>
          {comIcone ? <IconeDoApp modo="vivo">{iconeVivo}</IconeDoApp> : <Sinal />}
        </span>
      </button>
      <span className="sr-only" role="status">
        {vista === "repouso" || vista === "arrastando" ? "" : texto}
      </span>
    </div>
  );
}

export type DeslizeDeAssinarProps = {
  /** Chamado só pelo gesto de uma pessoa: o arraste até 94% da linha, ou a seta para a direita e o End. */
  aoAssinar: () => void;
  /** A fase que o produto controla; `pronto` sem ela. Na falha, o produto volta a `pronto` e mostra o erro dele. */
  fase?: Exclude<FaseDoDeslize, "recusado">;
  /** O que falta antes de assinar ("Aceite e senha primeiro"): a caneta trava e a frase fica no lugar do rótulo. */
  travado?: string | false;
  /** O `<svg>` do ícone do produto, com as partes marcadas: no Assinando a caneta vira o ícone vivo. Sem ele, o giro. */
  icone?: ReactNode;
  rotulo?: string;
  rotuloEnviando?: string;
  rotuloConfirmado?: string;
  className?: string;
};

/**
 * Deslize para assinar: a caneta corre sobre a linha tracejada com o X e deixa o traço. Assina só com o gesto de uma
 * pessoa (isTrusted do começo ao fim, solta depois de 94% da linha) ou no teclado (a seta para a direita anda um
 * quarto, o End vai ao fim; a tecla presa não anda). O clique e o Enter nunca assinam. Travado, mostra o que falta.
 */
export function DeslizeDeAssinar({
  aoAssinar,
  fase = "pronto",
  travado,
  icone,
  rotulo = "Deslize para assinar",
  rotuloEnviando = "Assinando…",
  rotuloConfirmado = "Assinado",
  className,
}: DeslizeDeAssinarProps) {
  const trilho = useRef<HTMLDivElement>(null);
  const doApp = useIconeDoApp();
  const arraste = useRef<Arraste | null>(null);
  const [avanco, setAvanco] = useState(0);
  const [arrastando, setArrastando] = useState(false);

  // a fase que vem de fora, ou a trava, solta o arraste e põe a caneta no começo
  useEffect(() => {
    arraste.current = null;
    setArrastando(false);
    setAvanco(0);
  }, [fase, travado]);

  const vista = fase !== "pronto" ? fase : travado ? "travado" : arrastando ? "arrastando" : "repouso";
  const livre = vista === "repouso" || vista === "arrastando";

  const voltar = () => {
    setArrastando(false);
    setAvanco(0);
  };

  /** O curso da caneta em px do desenho: do começo ao fim da linha. */
  const cursoDoDesenho = () => (trilho.current ? trilho.current.offsetWidth - 2 * MARGEM_DA_LINHA : 0);

  const aoPegar = (e: PointerEvent<HTMLButtonElement>) => {
    if (!livre || !e.nativeEvent.isTrusted || e.button !== 0 || !trilho.current) return;
    const escala = escalaDe(trilho.current);
    const curso = cursoDoDesenho() * escala;
    if (curso <= 0) return;
    // parte de onde a caneta está na tela, sem saltar para o dedo
    const jaAndou =
      e.currentTarget.getBoundingClientRect().left -
      trilho.current.getBoundingClientRect().left -
      (MARGEM_DA_LINHA - CANETA / 2) * escala;
    const inicial = jaAndou > 0.5 ? limitado(jaAndou / curso) : 0;
    arraste.current = { pegou: e.clientX, origem: e.clientX - inicial * curso, curso, moveu: false, avanco: inicial, humano: true };
    setArrastando(true);
    setAvanco(inicial);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const aoArrastar = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arraste.current;
    if (!a) return;
    if (!e.nativeEvent.isTrusted) a.humano = false;
    if (!a.moveu && Math.abs(e.clientX - a.pegou) < MOVIMENTO_MINIMO) return;
    a.moveu = true;
    a.avanco = limitado((e.clientX - a.origem) / a.curso);
    setAvanco(a.avanco);
  };

  const aoSoltar = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arraste.current;
    arraste.current = null;
    if (!a) return;
    // a posição vem do ponteiro deste evento: o estado pode estar um desenho atrás
    const final = limitado((e.clientX - a.origem) / a.curso);
    const humano = a.humano && e.type === "pointerup" && e.nativeEvent.isTrusted;
    voltar();
    if (humano && a.moveu && final >= FIM_DO_ASSINAR) aoAssinar();
  };

  const aoTeclar = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    // cada passo é uma tecla apertada: a tecla presa não anda
    if (!livre || !e.nativeEvent.isTrusted || e.repeat) return;
    const proximo =
      e.key === "Home" ? 0 : e.key === "End" ? 1 : limitado(avanco + (e.key === "ArrowRight" ? 0.25 : -0.25));
    if (proximo >= FIM_DO_ASSINAR) {
      voltar();
      aoAssinar();
      return;
    }
    setAvanco(proximo);
  };

  const texto =
    vista === "enviando" ? rotuloEnviando : vista === "confirmado" ? rotuloConfirmado : vista === "travado" ? travado || rotulo : rotulo;
  const iconeVivo = icone ?? doApp;
  const comIcone = vista === "enviando" && Boolean(iconeVivo);
  const Sinal = vista === "travado" ? Lock : vista === "confirmado" ? Check : vista === "enviando" ? LoaderCircle : PenLine;

  return (
    <div
      ref={trilho}
      className={cn("db-deslize db-deslize--assinar", className)}
      data-fase={vista}
      data-icone={comIcone || undefined}
      style={{ "--avanco": avanco } as CSSProperties}
    >
      <span className="db-deslize-xis" aria-hidden>
        X
      </span>
      <span className="db-deslize-linha" aria-hidden />
      <span className="db-deslize-traco" aria-hidden />
      <span className="db-deslize-texto" aria-hidden>
        {texto}
      </span>
      <button
        type="button"
        className="db-deslize-caneta"
        role="slider"
        aria-label={texto}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round((vista === "enviando" || vista === "confirmado" ? 1 : avanco) * 100)}
        aria-disabled={!livre || undefined}
        onPointerDown={aoPegar}
        onPointerMove={aoArrastar}
        onPointerUp={aoSoltar}
        onPointerCancel={aoSoltar}
        onKeyDown={aoTeclar}
      >
        <span className="db-deslize-sinal" aria-hidden>
          {comIcone ? <IconeDoApp modo="vivo">{iconeVivo}</IconeDoApp> : <Sinal />}
        </span>
      </button>
      <span className="sr-only" role="status">
        {vista === "enviando" || vista === "confirmado" ? texto : ""}
      </span>
    </div>
  );
}
