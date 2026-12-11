// A pilha de fichas do detalhe. O detalhe abre no modal e o que abre de dentro
// dele entra na pilha do mesmo modal, nunca um modal por cima. A pilha inteira
// mora na URL (?ficha=tarefa:BOD-17|commit:45bca55), então o link copiado reabre
// o mesmo caminho. O núcleo não conhece roteador: quem lê e escreve a URL é um
// adaptador (`@dalbosco/kit/tanstack`).

import { useMemo } from "react";

/**
 * O que a pilha pede ao roteador. Cada ficha aberta é uma entrada do histórico;
 * `empilhadas` é quantas seguidas a pilha criou (vive no state da entrada).
 * Voltar desce o histórico até onde ele cobre, igual ao "voltar" do navegador;
 * o resto, como a pilha que veio inteira pelo link, se substitui.
 */
export type AdaptadorDaPilha = {
  /** O `?ficha=` de agora. */
  ler: () => string | undefined;
  /** Grava o `?ficha=` (undefined tira) e o `empilhadas` no state; `empilhar` cria entrada no histórico, senão substitui. */
  escrever: (valor: string | undefined, opcoes: { empilhar: boolean; empilhadas: number }) => void;
  /** Desce `passos` entradas do histórico. */
  voltar: (passos: number) => void;
  /** O `empilhadas` do state da entrada de agora (0 quando não há). */
  empilhadas: () => number;
};

export type Pilha = {
  /** A ficha do topo, a que o modal mostra; undefined com o modal fechado. */
  ficha: string | undefined;
  /** Todas, da primeira ao topo (a trilha do modal). */
  fichas: string[];
  /** Abre do zero, de fora do modal (a linha de uma lista). */
  abrir: (valor: string) => void;
  /** Abre por cima, de dentro do modal; a mesma ficha já no topo não duplica. */
  empilhar: (valor: string) => void;
  /** Desce uma ficha; na primeira, fecha. */
  voltar: () => void;
  /** Salta para um nível da trilha (0 é a primeira), tirando as de cima. */
  irPara?: (nivel: number) => void;
  /** Fecha o modal e a pilha inteira. */
  fechar: () => void;
};

function lerFichas(valor: string | undefined): string[] {
  if (!valor) return [];
  return valor
    .split("|")
    .map((parte) => decodeURIComponent(parte))
    .filter(Boolean);
}

// Só o `%` e o separador `|` se escapam: o resto (`tarefa:BOD-17`) a URL leva como é, e quem codifica o search é o
// roteador. Codificar tudo aqui somava com a dele (`tenant%253A2`). O `lerFichas` lê também os links antigos.
function escreverFichas(fichas: string[]): string | undefined {
  return fichas.length ? fichas.map((f) => f.replace(/%/g, "%25").replace(/\|/g, "%7C")).join("|") : undefined;
}

/** Monta o `usePilha` em cima de um adaptador de URL. O valor de uma ficha é um texto do app (`"tarefa:BOD-17"`). */
export function criarUsePilha(useAdaptador: () => AdaptadorDaPilha): () => Pilha {
  return function usePilha() {
    return usePilhaDoAdaptador(useAdaptador());
  };
}

/** A pilha sobre um adaptador já montado (o `useDetalheNaUrl` do adaptador, com o parâmetro dele). */
export function usePilhaDoAdaptador(adaptador: AdaptadorDaPilha): Pilha {
  const valor = adaptador.ler();
  const fichas = useMemo(() => lerFichas(valor), [valor]);

  return useMemo<Pilha>(() => {
    const descer = (ate: number) => {
      const passos = fichas.length - ate;
      if (passos <= 0) return;
      if (passos <= adaptador.empilhadas()) adaptador.voltar(passos);
      else adaptador.escrever(escreverFichas(fichas.slice(0, ate)), { empilhar: false, empilhadas: 0 });
    };
    return {
      ficha: fichas.at(-1),
      fichas,
      // Com a pilha vazia cria a entrada (o voltar do navegador fecha); por cima de uma pilha aberta, substitui.
      abrir: (nova) => adaptador.escrever(escreverFichas([nova]), fichas.length ? { empilhar: false, empilhadas: 0 } : { empilhar: true, empilhadas: 1 }),
      empilhar: (nova) => {
        if (fichas.at(-1) === nova) return;
        adaptador.escrever(escreverFichas([...fichas, nova]), { empilhar: true, empilhadas: (fichas.length ? adaptador.empilhadas() : 0) + 1 });
      },
      voltar: () => descer(fichas.length - 1),
      irPara: (nivel) => descer(nivel + 1),
      fechar: () => descer(0),
    };
  }, [adaptador, fichas]);
}
