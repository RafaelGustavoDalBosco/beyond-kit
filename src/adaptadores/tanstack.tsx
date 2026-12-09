// --- pilha de fichas ---
// O adaptador da pilha para o TanStack Router: `?ficha=` no search,
// `empilhadas` no state da location e `router.history.go(-n)` para voltar.

import { createLink, useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import type { LinkComponent } from "@tanstack/react-router";
import { useMemo } from "react";

import { AbaDeRota } from "../casca/abas";
import { ItemDaBarra } from "../casca/barra-do-celular";
import { ItemDoDock } from "../casca/dock";
import { ItemDaFaixa } from "../casca/faixa";
import { ItemDoMenuLateral } from "../casca/menu-lateral";
import { criarUsePilha, usePilhaDoAdaptador } from "../sobreposicoes/pilha";
import type { AdaptadorDaPilha } from "../sobreposicoes/pilha";

/** O adaptador da pilha num parâmetro do search: `ficha` (o padrão, o da `PilhaDeFichas`) ou o do app (`"t"`). */
export function useAdaptadorDaPilha(parametro = "ficha"): AdaptadorDaPilha {
  const busca = useSearch({ strict: false }) as Record<string, unknown>;
  const navegar = useNavigate();
  const router = useRouter();
  // O search do TanStack lê `?t=42` como número: a pilha é sempre texto.
  const bruto = busca[parametro];
  const ficha = bruto === undefined || bruto === null || bruto === "" ? undefined : String(bruto);
  // Cada parâmetro conta as entradas dele no state; o `ficha` mantém o nome de antes.
  const chave = parametro === "ficha" ? "empilhadas" : `empilhadas:${parametro}`;
  return useMemo<AdaptadorDaPilha>(
    () => ({
      ler: () => ficha,
      escrever: (valor, { empilhar, empilhadas }) => {
        // Um id só de algarismos volta à URL como número (`?t=42`, não `?t="42"`).
        const escrito = valor !== undefined && /^\d+$/.test(valor) ? Number(valor) : valor;
        void navegar({
          to: ".",
          search: ((s: Record<string, unknown>) => ({ ...s, [parametro]: escrito })) as never,
          state: ((s: Record<string, unknown>) => ({ ...s, [chave]: empilhadas })) as never,
          replace: !empilhar,
        });
      },
      voltar: (passos) => router.history.go(-passos),
      empilhadas: () => ((router.state.location.state as unknown as Record<string, number | undefined>)[chave] ?? 0),
    }),
    [ficha, navegar, router, parametro, chave],
  );
}

/** O `usePilha` pronto para o TanStack Router. */
export const usePilha = criarUsePilha(useAdaptadorDaPilha);

/**
 * O `useDetalhe` com a pilha na URL, num parâmetro do app (`useDetalheNaUrl("t")` guarda `?t=42`): o link reabre o
 * registro e o voltar do navegador fecha. Devolve o mesmo que o `useDetalhe<string>` (o id em texto).
 */
export function useDetalheNaUrl(parametro: string) {
  const pilha = usePilhaDoAdaptador(useAdaptadorDaPilha(parametro));
  return useMemo(
    () => ({
      pilha: pilha.fichas,
      topo: pilha.ficha,
      aberto: pilha.fichas.length > 0,
      abrir: pilha.abrir,
      empilhar: pilha.empilhar,
      voltar: pilha.voltar,
      irPara: pilha.irPara as (nivel: number) => void,
      fechar: pilha.fechar,
    }),
    [pilha],
  );
}

// --- casca ---
// Os elos: cada item de navegação da casca já ligado ao `Link` do TanStack Router. Recebem as props do `Link`
// (`to`, `params`, `search`, `activeOptions`...) mais as do item (`icone`, `contador`). O próprio `Link` diz quem
// está ativo (pela rota, como o `useMatchRoute`) e o item ganha o `is-on` e o `aria-current`. A rota que é prefixo
// de todas (o início, "/") leva `activeOptions={{ exact: true }}`.



const ATIVO = { className: "is-on" };

const FaixaLigada = createLink(ItemDaFaixa);
const MenuLigado = createLink(ItemDoMenuLateral);
const DockLigado = createLink(ItemDoDock);
const BarraLigada = createLink(ItemDaBarra);
const AbaLigada = createLink(AbaDeRota);

/** O item da navegação da faixa. */
export const EloDaFaixa: LinkComponent<typeof ItemDaFaixa> = (props) => <FaixaLigada activeProps={ATIVO} {...props} />;

/** O item do menu lateral. */
export const EloDoMenu: LinkComponent<typeof ItemDoMenuLateral> = (props) => <MenuLigado activeProps={ATIVO} {...props} />;

/** O item do dock. */
export const EloDoDock: LinkComponent<typeof ItemDoDock> = (props) => <DockLigado activeProps={ATIVO} {...props} />;

/** O item da barra do celular. */
export const EloDaBarra: LinkComponent<typeof ItemDaBarra> = (props) => <BarraLigada activeProps={ATIVO} {...props} />;

/** A aba que troca de rota (dentro das `AbasDeRota`). */
export const EloDaAba: LinkComponent<typeof AbaDeRota> = (props) => <AbaLigada activeProps={ATIVO} {...props} />;

// --- fichas ---
// O import fica aqui embaixo para o bloco só acrescentar ao arquivo.
import { criarUseFichas } from "../sobreposicoes/fichas";

/** O `useFichas` pronto para o TanStack Router (vai também na prop `useFichas` da `PilhaDeFichas`). */
export const useFichas = criarUseFichas(usePilha);
