import type { Plugin } from "vite";

export type OpcoesDoPwa = {
  /** O nome inteiro ("Hub · Dal Bosco Systems"). */
  nome: string;
  /** O nome embaixo do ícone na tela inicial ("Hub"). */
  nomeCurto: string;
  descricao?: string;
  /** A tela que o app instalado abre. Sem ele, "/". */
  inicio?: string;
  /** A cor da faixa do produto: theme_color e o botão da página offline. */
  faixa: string;
  /** A cor do fundo do produto: background_color e o fundo da página offline. */
  fundo: string;
  /** O ícone do push na barra de status do Android: caminho de um PNG de 96 px, silhueta branca em fundo transparente. */
  badge?: string;
};

/** Gera `manifest.webmanifest`, `sw.js` e `offline.html` na raiz do build e liga o manifest e o theme-color no index.html. */
export function pwaDoKit(opcoes: OpcoesDoPwa): Plugin;
