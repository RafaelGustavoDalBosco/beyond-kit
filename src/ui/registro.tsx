"use client";

import { ArrowLeft, History, type LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";

import { Bloco } from "./bloco";
import { DePara } from "./de-para";
import { Vazio } from "./estados";
import { Selo, type Tom } from "./selo";

// A tela de um registro (a obra, o cliente): o cabeçalho na superfície com a faixa de
// indicadores, o bloco de informações ao lado (rótulo de apoio, valor à direita), o histórico das alterações e a linha
// do tempo dos eventos.

const VOLTAR = "btn btn-icon shrink-0 [&_svg]:size-[17px]";

/** A seta de voltar do cabeçalho (o `.btn-icon`). Com `href` vira `<a>`; com `asChild`, o filho único (o `Link` do
 * roteador, vazio) leva o visual e a seta. */
export function BotaoDeVoltar({
  href,
  aoVoltar,
  asChild,
  children,
  rotulo = "Voltar",
}: {
  href?: string;
  aoVoltar?: () => void;
  asChild?: boolean;
  children?: ReactNode;
  rotulo?: string;
}) {
  if (asChild)
    return (
      <Slot.Root className={VOLTAR} aria-label={rotulo} title={rotulo}>
        <ArrowLeft />
        <Slot.Slottable>{children}</Slot.Slottable>
      </Slot.Root>
    );
  if (href)
    return (
      <a href={href} className={VOLTAR} aria-label={rotulo} title={rotulo}>
        <ArrowLeft />
      </a>
    );
  return (
    <button type="button" onClick={aoVoltar} className={VOLTAR} aria-label={rotulo} title={rotulo}>
      <ArrowLeft />
    </button>
  );
}

/** Um número da faixa do cabeçalho; `progresso` (0 a 1) põe a barra embaixo do valor. */
export type IndicadorDoRegistro = {
  rotulo: ReactNode;
  valor: ReactNode;
  tom?: "texto" | "positivo" | "destaque" | "atencao" | "erro";
  progresso?: number;
};

// O tom pinta só o rótulo; o número é tinta (nenhum número é azul nem colorido).
const COR = { texto: "text-texto-apoio", positivo: "text-positivo", destaque: "text-destaque", atencao: "text-atencao", erro: "text-erro" };
const COLUNAS = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-4"];

/** O alto da tela de um registro, numa caixa: a seta de voltar, o ícone do assunto num marcador neutro, o rótulo do
 * tipo, o título (`text-titulo`, peso forte), os selos, o subtítulo (a empresa, o CNPJ), as ações à direita e, embaixo,
 * a faixa de indicadores (até quatro por linha; o tom colore o rótulo, o número fica em tinta). */
export function CabecaDoRegistro({
  voltar,
  icone: Icone,
  rotulo,
  titulo,
  tituloFrase,
  subtitulo,
  selos,
  acoes,
  indicadores,
  className,
}: {
  /** O `BotaoDeVoltar`. */
  voltar?: ReactNode;
  icone?: LucideIcon;
  rotulo?: ReactNode;
  titulo: ReactNode;
  /** O título é uma frase longa, não o nome do registro: menor. */
  tituloFrase?: boolean;
  subtitulo?: ReactNode;
  selos?: ReactNode;
  acoes?: ReactNode;
  indicadores?: IndicadorDoRegistro[];
  className?: string;
}) {
  return (
    <Bloco className={className}>
      <div className="flex flex-wrap items-center gap-3.5 px-[22px] py-[18px] celular:items-start celular:gap-3 celular:p-4">
        {voltar}
        {Icone && (
          <span aria-hidden className="inline-grid size-10 shrink-0 place-items-center rounded-m bg-mesa text-texto-apoio [&_svg]:size-5">
            <Icone />
          </span>
        )}
        <div className="min-w-0 flex-1">
          {rotulo && <div className="mb-0.5 flex items-center gap-2 text-apoio font-medio text-texto-apoio">{rotulo}</div>}
          <h1
            className={cn(
              "m-0 font-forte tracking-titulo leading-titulo [overflow-wrap:anywhere]",
              tituloFrase ? "text-subtitulo" : "text-titulo celular:text-subtitulo",
            )}
          >
            {titulo}
          </h1>
          {selos && <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{selos}</div>}
          {subtitulo && <p className="m-0 mt-1 text-base text-texto-secundario">{subtitulo}</p>}
        </div>
        {acoes && <div className="flex flex-wrap items-center justify-end gap-2 sm:ml-auto">{acoes}</div>}
      </div>
      {indicadores && indicadores.length > 0 && (
        <div className={cn("grid grid-cols-2 border-t border-borda-suave md:divide-x md:divide-borda-suave", COLUNAS[Math.min(indicadores.length, 4)])}>
          {indicadores.map((i, n) => (
            <div key={n} className="min-w-0 px-[22px] py-3 celular:px-4">
              <div className={cn("text-apoio font-forte", COR[i.tom ?? "texto"])}>{i.rotulo}</div>
              <div className="numero mt-0.5 truncate text-subtitulo leading-titulo font-forte tracking-titulo text-texto">
                {i.valor}
              </div>
              {i.progresso != null && (
                <div className="barra">
                  <i style={{ width: `${Math.min(100, Math.max(0, Math.round(i.progresso * 100)))}%` }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Bloco>
  );
}

/** O bloco de informações ao lado do registro: o título em frase (opcional) e as linhas rótulo → valor, com o fio
 * suave entre elas. */
export function Informacoes({
  titulo,
  solto,
  children,
  className,
}: {
  titulo?: ReactNode;
  /** Sem a caixa em volta (dentro de um `Bloco` que já existe). */
  solto?: boolean;
  children: ReactNode;
  className?: string;
}) {
  if (solto)
    return (
      <div className={cn("flex flex-col gap-1 text-base", className)}>
        {titulo && <h3 className="card-title m-0">{titulo}</h3>}
        <dl className="m-0 flex flex-col">{children}</dl>
      </div>
    );
  return (
    <Bloco className={cn("flex flex-col gap-1 px-[18px] pt-4 pb-2 text-base", className)}>
      {titulo && <h3 className="card-title m-0">{titulo}</h3>}
      <dl className="m-0 flex flex-col">{children}</dl>
    </Bloco>
  );
}

/** Uma linha das `Informacoes`: o rótulo de apoio à esquerda, o valor à direita. */
export function Informacao({ rotulo, children }: { rotulo: ReactNode; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-t border-borda-suave py-2 first:border-t-0">
      <dt className="shrink-0 text-texto-apoio">{rotulo}</dt>
      <dd className="m-0 min-w-0 text-right font-medio text-texto [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

/** Um evento do histórico: o que houve, quem, quando e o que mudou (o campo, o valor antigo e o novo). A `acao` é uma
 * das três ou livre, com o rótulo e o tom do selo (Aberta, Atribuída, Resolvida). `frase` é o texto livre do evento
 * ("Cliente pediu troca do tamanho"), embaixo do selo, com ou sem `mudancas`. */
export type EventoDoHistorico = {
  id: string | number;
  acao: "criacao" | "alteracao" | "exclusao" | { rotulo: ReactNode; tom: Tom };
  autor?: ReactNode;
  quando: ReactNode;
  frase?: ReactNode;
  mudancas?: { campo: ReactNode; de?: ReactNode; para?: ReactNode }[];
};

// A alteração é neutra: azul é interação, não estado.
const ACAO: Record<"criacao" | "alteracao" | "exclusao", [ReactNode, Tom]> = {
  criacao: ["Criação", "positivo"],
  alteracao: ["Alteração", "neutro"],
  exclusao: ["Exclusão", "erro"],
};

const semValor = (v: ReactNode) => v == null || v === "";

/** O histórico de um registro: uma caixa por evento, com a frase do evento e o `DePara` de cada campo (o valor antigo
 * riscado, o novo). `compacto` (a coluna estreita, a gaveta, a seção do detalhe) tira as caixas: os eventos ficam numa
 * lista separada pelo fio suave, a frase em letra de apoio e o campo em cima do `DePara`. */
export function Historico({
  eventos,
  vazio = "Nenhuma alteração registrada.",
  compacto,
}: {
  eventos: EventoDoHistorico[];
  vazio?: ReactNode;
  compacto?: boolean;
}) {
  if (eventos.length === 0) return <Vazio titulo={vazio} icone={History} />;
  return (
    <ol className={cn("m-0 flex list-none flex-col p-0", !compacto && "gap-2.5")}>
      {eventos.map((e) => {
        const [rotulo, tom] = typeof e.acao === "string" ? ACAO[e.acao] : [e.acao.rotulo, e.acao.tom];
        const cabeca = (
          <div className={cn("flex justify-between gap-3", compacto ? "items-start" : "items-center")}>
            <div className={cn("flex min-w-0 flex-wrap items-center", compacto ? "gap-x-2 gap-y-1" : "gap-2")}>
              <Selo tom={tom}>{rotulo}</Selo>
              {e.autor && (
                <span className={cn("text-texto-secundario", compacto ? "text-apoio" : "text-base")}>
                  por <strong className="font-medio text-texto">{e.autor}</strong>
                </span>
              )}
            </div>
            <span className={cn("numero shrink-0 text-apoio text-texto-apoio", compacto && "pt-0.5")}>{e.quando}</span>
          </div>
        );
        const frase = e.frase != null && e.frase !== "" && (
          <p
            className={cn(
              "m-0 mt-1.5 [overflow-wrap:anywhere]",
              compacto ? "text-apoio text-texto-secundario" : "text-base text-texto",
            )}
          >
            {e.frase}
          </p>
        );
        const mudancas = e.mudancas && e.mudancas.length > 0 && (
          <dl
            className={cn(
              "m-0 flex flex-col",
              compacto ? "mt-2 gap-1" : "mt-3 gap-1.5 border-t border-borda-suave pt-3",
            )}
          >
            {e.mudancas.map((m, n) => (
              <div key={n} className={cn("text-apoio", compacto ? "flex flex-col" : "flex items-start gap-2")}>
                <dt className={cn("text-texto-apoio", !compacto && "w-32 shrink-0 pt-0.5")}>{m.campo}</dt>
                <dd className="m-0 min-w-0">
                  <DePara de={semValor(m.de) ? null : m.de} para={semValor(m.para) ? null : m.para} />
                </dd>
              </div>
            ))}
          </dl>
        );
        if (compacto)
          return (
            <li key={e.id} className="border-t border-borda-suave py-2.5 first:border-t-0 first:pt-0 last:pb-0">
              {cabeca}
              {frase}
              {mudancas}
            </li>
          );
        return (
          <li key={e.id}>
            <Bloco className="px-[18px] py-3.5">
              {cabeca}
              {frase}
              {mudancas}
            </Bloco>
          </li>
        );
      })}
    </ol>
  );
}

/** Um evento da `LinhaDoTempo`: o título (o que houve), a frase livre e a data/hora. `atual` marca o passo em que o
 * registro está agora (o último, em geral). */
export type EventoDaLinhaDoTempo = {
  id?: string | number;
  titulo: ReactNode;
  frase?: ReactNode;
  quando?: ReactNode;
  atual?: boolean;
};

/** A linha do tempo de um registro (o acompanhamento do pedido, os passos de um chamado): um ponto por evento, ligados
 * pelo fio vertical, com o título, a frase e a data/hora embaixo. O ponto é neutro; o do evento `atual` fica no azul
 * vivo com o halo, como o passo atual das `Etapas`, e o título dele em peso forte. A ordem é a de `eventos`. */
export function LinhaDoTempo({
  eventos,
  vazio,
  className,
}: {
  eventos: EventoDaLinhaDoTempo[];
  /** O que aparece sem evento nenhum; sem ele, nada. */
  vazio?: ReactNode;
  className?: string;
}) {
  if (eventos.length === 0) return vazio ? <Vazio titulo={vazio} icone={History} /> : null;
  return (
    <ol className={cn("m-0 flex list-none flex-col p-0", className)}>
      {eventos.map((e, i) => {
        const ultimo = i === eventos.length - 1;
        return (
          <li
            key={e.id ?? i}
            aria-current={e.atual ? "step" : undefined}
            className="relative flex gap-3 pb-3.5 last:pb-0"
          >
            {/* o fio até o ponto seguinte */}
            {!ultimo && <span aria-hidden className="absolute top-4 bottom-0 left-[5px] w-0.5 rounded-full bg-borda" />}
            <span
              aria-hidden
              className={cn(
                "relative mt-1 size-3 shrink-0 rounded-full",
                e.atual ? "bg-acao-viva ring-3 ring-acao-100" : "bg-borda-forte",
              )}
            />
            <div className="min-w-0">
              <p className={cn("m-0 text-base text-texto", e.atual ? "font-forte" : "font-medio")}>{e.titulo}</p>
              {e.frase != null && e.frase !== "" && (
                <p className="m-0 mt-px text-apoio text-texto-secundario [overflow-wrap:anywhere]">{e.frase}</p>
              )}
              {e.quando != null && <span className="numero block text-apoio text-texto-apoio">{e.quando}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
