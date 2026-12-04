"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "../lib/cn";
import { Botao } from "./botao";
import { AreaDeTexto, Campo } from "./campo";

// A ficha editável no lugar: o valor se lê como texto e vira campo no clique, salvando na hora. O select e a data
// que ficam sempre à mostra levam a classe `no-lugar` no `.input` (o `componentes.css`): sem fundo, sem borda e sem
// a seta até o hover.

/** O `Modal` do kit escuta o Esc no document, na captura: enquanto um campo está em edição, a window (que vem antes
 * na captura) segura o Esc e só cancela a edição, sem fechar a ficha. */
export function useEscSoNoCampo(ativo: boolean, aoEsc: () => void) {
  const ref = useRef(aoEsc);
  useEffect(() => {
    ref.current = aoEsc;
  });
  useEffect(() => {
    if (!ativo) return;
    const segurar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      ref.current();
    };
    window.addEventListener("keydown", segurar, true);
    return () => window.removeEventListener("keydown", segurar, true);
  }, [ativo]);
}

/** Texto que se lê como texto e vira campo no clique. Uma linha salva no Enter e ao sair; `multilinha`, no Salvar (ou
 * Ctrl+Enter). Esc desiste. `vazio` é o que aparece sem valor; os filhos trocam o desenho do valor lido. `aberto`
 * nasce em edição (o registro novo) e `aoFechar` avisa quando a edição acaba. */
export function TextoNoLugar({
  valor,
  vazio,
  multilinha,
  aberto,
  aoFechar,
  aoSalvar,
  className,
  children,
}: {
  valor: string;
  vazio: ReactNode;
  multilinha?: boolean;
  aberto?: boolean;
  aoFechar?: () => void;
  aoSalvar: (valor: string) => void;
  className?: string;
  children?: ReactNode;
}) {
  const [rascunho, setRascunho] = useState<string | null>(aberto ? valor : null);
  const desistiu = useRef(false);
  const editando = rascunho !== null;
  const fechar = () => {
    setRascunho(null);
    aoFechar?.();
  };
  const salvar = () => {
    if (rascunho !== null && rascunho.trim() !== valor.trim()) aoSalvar(rascunho.trim());
    fechar();
  };
  useEscSoNoCampo(editando, () => {
    desistiu.current = true;
    fechar();
  });

  if (rascunho !== null && multilinha)
    return (
      <div className="flex flex-col gap-2">
        <AreaDeTexto
          autoFocus
          className="min-h-[160px]"
          rows={Math.min(24, Math.max(6, rascunho.split("\n").length + 1))}
          value={rascunho}
          onChange={(e) => setRascunho(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              salvar();
            }
          }}
        />
        <div className="flex gap-2">
          <Botao tamanho="sm" tipo="primario" onClick={salvar}>
            Salvar
          </Botao>
          <Botao tamanho="sm" tipo="fantasma" onClick={fechar}>
            Cancelar
          </Botao>
        </div>
      </div>
    );
  if (rascunho !== null)
    return (
      <Campo
        autoFocus
        className={className}
        value={rascunho}
        onChange={(e) => setRascunho(e.target.value)}
        onBlur={() => {
          if (desistiu.current) desistiu.current = false;
          else salvar();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            salvar();
          }
        }}
      />
    );
  return (
    <button
      type="button"
      onClick={() => {
        desistiu.current = false;
        setRascunho(valor);
      }}
      className={cn("-mx-2 block w-[calc(100%+1rem)] cursor-text rounded-m px-2 py-1 text-left transition-colors hover:bg-hover", className)}
    >
      {valor ? (
        (children ?? <span className={cn("break-words", multilinha && "whitespace-pre-wrap")}>{valor}</span>)
      ) : (
        <span className="text-texto-fraco">{vazio}</span>
      )}
    </button>
  );
}

/** A data no lugar (o prazo): a data lida no campo `no-lugar`, que salva ao escolher; sem data, o `vazio` ("Sem
 * prazo") que abre o campo no clique. Apagar a data salva `null`. */
export function DataNoLugar({ valor, vazio, aoSalvar }: { valor: string | null; vazio: ReactNode; aoSalvar: (valor: string | null) => void }) {
  const [aberto, setAberto] = useState(false);
  useEscSoNoCampo(aberto, () => setAberto(false));
  if (aberto || valor)
    return (
      <Campo
        type="date"
        autoFocus={aberto}
        className="no-lugar"
        value={valor ?? ""}
        onChange={(e) => aoSalvar(e.target.value || null)}
        onBlur={() => setAberto(false)}
      />
    );
  return (
    <button type="button" className="-mx-2 rounded-m px-2 py-1 text-texto-fraco hover:bg-hover" onClick={() => setAberto(true)}>
      {vazio}
    </button>
  );
}
