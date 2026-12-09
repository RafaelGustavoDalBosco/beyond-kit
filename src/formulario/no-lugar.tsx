import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";
import { AreaDeTexto, Entrada } from "./campo";
import { juntarRefs } from "./refs";

// A edição no lugar: o campo que se lê como texto e vira controle no clique, salvando na hora (sem Salvar no rodapé).
// O visual "sem borda até o hover ou o foco" é a classe `db-nolugar`.

/**
 * Enquanto `ativo`, o Esc só chama `aoEsc` e não chega a mais ninguém. O `Modal` (Radix) escuta o Esc no document, na
 * captura; a window vem antes, então segura a tecla e o modal em volta não fecha.
 */
export function useEscSoNoCampo(ativo: boolean, aoEsc: () => void) {
  const ref = useRef(aoEsc);
  useEffect(() => {
    ref.current = aoEsc;
  });
  useEffect(() => {
    if (!ativo) return;
    const segurar = (evento: KeyboardEvent) => {
      if (evento.key !== "Escape") return;
      evento.stopPropagation();
      ref.current();
    };
    window.addEventListener("keydown", segurar, true);
    return () => window.removeEventListener("keydown", segurar, true);
  }, [ativo]);
}

/* ---------- texto ---------- */

export type TextoNoLugarProps = Omit<ComponentProps<"button">, "type" | "value" | "children"> & {
  valor: string;
  /** Sai sem as pontas em branco, e só quando mudou. */
  aoSalvar: (valor: string) => void;
  /** O nome do campo para o leitor de tela. */
  rotulo: string;
  /** O que aparece sem valor ("Adicionar descrição…"). */
  vazio?: ReactNode;
  /** Várias linhas: salva no Salvar ou com Ctrl+Enter. Uma linha salva no Enter e ao sair. */
  multilinha?: boolean;
  /** Nasce em edição. */
  aberto?: boolean;
  /** Avisa quando a edição acaba, salvando ou não. */
  aoFechar?: () => void;
  /** Troca o desenho do valor lido (um link, um trecho em mono). */
  children?: ReactNode;
};

/** O texto que se lê como texto e vira campo no clique. Esc desiste. O `className` vai no texto lido e na entrada de uma linha; o resto, no texto lido. */
export function TextoNoLugar({ valor, aoSalvar, rotulo, vazio, multilinha, aberto, aoFechar, className, children, onClick, ...resto }: TextoNoLugarProps) {
  const [rascunho, setRascunho] = useState<string | null>(aberto ? valor : null);
  // O Esc tira o campo da tela, e o blur que vem junto não pode salvar.
  const desistiu = useRef(false);
  const fechar = () => {
    setRascunho(null);
    aoFechar?.();
  };
  const salvar = () => {
    if (rascunho !== null && rascunho.trim() !== valor.trim()) aoSalvar(rascunho.trim());
    fechar();
  };
  useEscSoNoCampo(rascunho !== null, () => {
    desistiu.current = true;
    fechar();
  });

  if (rascunho !== null && multilinha)
    return (
      <div className="db-nolugar__edicao">
        <AreaDeTexto
          autoFocus
          aria-label={rotulo}
          rows={Math.min(24, Math.max(6, rascunho.split("\n").length + 1))}
          value={rascunho}
          onChange={(evento) => setRascunho(evento.target.value)}
          onKeyDown={(evento) => {
            if (evento.key !== "Enter" || !(evento.ctrlKey || evento.metaKey)) return;
            evento.preventDefault();
            salvar();
          }}
        />
        <div>
          <Botao tamanho="p" tipo="primario" onClick={salvar}>
            Salvar
          </Botao>
          <Botao tamanho="p" tipo="fantasma" onClick={fechar}>
            Cancelar
          </Botao>
        </div>
      </div>
    );
  if (rascunho !== null)
    return (
      <Entrada
        autoFocus
        aria-label={rotulo}
        className={className}
        value={rascunho}
        onChange={(evento) => setRascunho(evento.target.value)}
        onBlur={() => {
          if (desistiu.current) desistiu.current = false;
          else salvar();
        }}
        onKeyDown={(evento) => {
          if (evento.key !== "Enter") return;
          evento.preventDefault();
          salvar();
        }}
      />
    );
  return (
    <button
      type="button"
      className={cn("db-nolugar db-nolugar--texto", className)}
      {...resto}
      onClick={(evento) => {
        onClick?.(evento);
        desistiu.current = false;
        setRascunho(valor);
      }}
    >
      <span className="sr-only">{rotulo}: </span>
      {valor ? (children ?? <span className={cn("break-words", multilinha && "whitespace-pre-wrap")}>{valor}</span>) : <span className="db-faint">{vazio}</span>}
    </button>
  );
}

/* ---------- número ---------- */

export type NumeroNoLugarProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> & {
  /** Aceita o número em texto, como a API costuma mandar ("1250.00"). */
  valor: number | string;
  /** Só quando o número mudou e é válido; senão o campo volta ao valor. */
  aoSalvar: (valor: number) => void;
  rotulo: string;
};

/** O número editado na própria linha: salva ao sair e no Enter; Esc volta ao valor. Sem o `step`, aceita decimais. */
export function NumeroNoLugar({ valor, aoSalvar, rotulo, className, step = "any", onFocus, onBlur, onKeyDown, ref, ...resto }: NumeroNoLugarProps) {
  const [rascunho, setRascunho] = useState(String(valor));
  const [emFoco, setEmFoco] = useState(false);
  const no = useRef<HTMLInputElement>(null);
  const desistiu = useRef(false);
  useEffect(() => setRascunho(String(valor)), [valor]);
  useEscSoNoCampo(emFoco, () => {
    desistiu.current = true;
    no.current?.blur();
  });

  function sair() {
    const numero = Number(rascunho);
    const mudou = !desistiu.current && rascunho.trim() !== "" && !Number.isNaN(numero) && numero !== Number(valor);
    desistiu.current = false;
    if (mudou) aoSalvar(numero);
    else setRascunho(String(valor));
  }

  return (
    <input
      type="number"
      step={step}
      aria-label={rotulo}
      className={cn("db-nolugar w-32", className)}
      {...resto}
      ref={juntarRefs(no, ref)}
      value={rascunho}
      onChange={(evento) => setRascunho(evento.target.value)}
      onFocus={(evento) => {
        onFocus?.(evento);
        setEmFoco(true);
      }}
      onBlur={(evento) => {
        onBlur?.(evento);
        setEmFoco(false);
        sair();
      }}
      onKeyDown={(evento) => {
        onKeyDown?.(evento);
        if (evento.key === "Enter") evento.currentTarget.blur();
      }}
    />
  );
}

/* ---------- data ---------- */

export type DataNoLugarProps = Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> & {
  /** A data em `AAAA-MM-DD` (ou `AAAA-MM` com `mes`), ou `null` sem data. */
  valor: string | null;
  /** Salva ao escolher; apagar a data salva `null`. */
  aoSalvar: (valor: string | null) => void;
  rotulo: string;
  /** Sem data, o texto que abre o campo no clique ("Sem prazo"). Sem ele, o campo de data fica sempre à vista. */
  vazio?: ReactNode;
  /** Escolhe só o mês (`AAAA-MM`), não o dia. */
  mes?: boolean;
};

/** A data editada no lugar. O `className` e o resto vão no campo de data. */
export function DataNoLugar({ valor, aoSalvar, rotulo, vazio, mes, className, onBlur, ...resto }: DataNoLugarProps) {
  const [aberto, setAberto] = useState(false);
  useEscSoNoCampo(aberto, () => setAberto(false));
  if (vazio != null && !valor && !aberto)
    return (
      <button type="button" className="db-nolugar db-faint" disabled={resto.disabled} onClick={() => setAberto(true)}>
        <span className="sr-only">{rotulo}: </span>
        {vazio}
      </button>
    );
  return (
    <input
      type={mes ? "month" : "date"}
      aria-label={rotulo}
      autoFocus={aberto}
      className={cn("db-nolugar", className)}
      {...resto}
      value={valor ?? ""}
      onChange={(evento) => aoSalvar(evento.target.value || null)}
      onBlur={(evento) => {
        onBlur?.(evento);
        setAberto(false);
      }}
    />
  );
}

/* ---------- seleção e selo ---------- */

export type SelecaoNoLugarProps<T extends string = string> = Omit<ComponentProps<"select">, "value" | "defaultValue" | "onChange" | "multiple"> & {
  valor: T;
  /** Salva ao escolher. */
  aoSalvar: (valor: T) => void;
  rotulo: string;
};

/** O select sem borda até o hover ou o foco; os filhos são `<option>`. */
export function SelecaoNoLugar<T extends string = string>({ valor, aoSalvar, rotulo, className, ...resto }: SelecaoNoLugarProps<T>) {
  return <select aria-label={rotulo} className={cn("db-select db-nolugar", className)} {...resto} value={valor} onChange={(evento) => aoSalvar(evento.target.value as T)} />;
}

export type SeloNoLugarProps<T extends string = string> = SelecaoNoLugarProps<T> & {
  /** O selo do valor atual (um `Selo`). */
  selo: ReactNode;
};

/**
 * O selo que se troca no clique: o selo à vista e, por cima dele, a escolha nativa invisível. Os filhos são `<option>`.
 * O `className` vai no invólucro; o resto, no select.
 */
export function SeloNoLugar<T extends string = string>({ selo, valor, aoSalvar, rotulo, className, ...resto }: SeloNoLugarProps<T>) {
  return (
    <span className={cn("db-nolugar db-nolugar--selo db-sm", className)}>
      {selo}
      <ChevronDown aria-hidden />
      <select aria-label={rotulo} {...resto} value={valor} onChange={(evento) => aoSalvar(evento.target.value as T)} />
    </span>
  );
}
