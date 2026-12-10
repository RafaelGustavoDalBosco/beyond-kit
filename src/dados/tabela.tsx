import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import type { ColumnDef, ColumnMeta, RowData, RowSelectionState, SortingState } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Coluna de valor: cabeçalho e células alinhados à direita. */
    numero?: boolean;
    /** Coluna que fica parada à esquerda na rolagem horizontal. Só na primeira coluna. */
    fixa?: boolean;
    /** Coluna que fica parada à direita na rolagem horizontal (a de alertas, a de ações). Só na última coluna. */
    fixaADireita?: boolean;
    /** Coluna que some no celular (abaixo de 720px): a de apoio, que a linha dispensa na tela estreita. Nunca a primeira. */
    escondeNoCelular?: boolean;
    /** Só para o tipo: sem uso, os parâmetros da interface não compilam com `noUnusedParameters`. */
    readonly _tipos?: [TData, TValue];
  }
}

// biome-ignore lint/suspicious/noExplicitAny: a meta é a mesma para qualquer coluna
function classeDaColuna(meta: ColumnMeta<any, unknown> | undefined) {
  return cn(meta?.numero && "db-num", meta?.fixa && "db-table__pin", meta?.fixaADireita && "db-table__pin-r", meta?.escondeNoCelular && "db-table__larga") || undefined;
}

const LARGURAS_DO_ESQUELETO = ["70%", "55%", "45%", "60%"] as const;

const TOM_DA_LINHA = { atencao: "db-table__row--warn", erro: "db-table__row--err", ok: "db-table__row--ok", apagada: "db-table__row--off", neutra: "db-table__row--neutra" } as const;

/** O tom de uma linha: o fundo suave do tom; `apagada` esmaece a linha que já saiu da conta (a paga). */
export type TomDaLinha = keyof typeof TOM_DA_LINHA;

/** A coluna ordenada e o sentido. */
export type Ordenacao = { coluna: string; desc: boolean };

export type TabelaProps<T> = Omit<ComponentProps<"div">, "children"> & {
  /**
   * As colunas do TanStack Table. `meta: { numero: true }` alinha a coluna à direita e `meta: { fixa: true }` prende
   * a primeira coluna na rolagem horizontal; `meta: { escondeNoCelular: true }` tira a coluna abaixo de 720px. Coluna com `footer` liga a linha de totais no pé da tabela.
   */
  // biome-ignore lint/suspicious/noExplicitAny: o valor de cada coluna tem um tipo diferente
  colunas: ColumnDef<T, any>[];
  dados: T[];
  /** O id estável da linha; sem ele vale a posição, e a seleção se perde quando os dados mudam. */
  idDaLinha?: (linha: T) => string;
  /** Os ids das linhas marcadas. */
  selecionadas?: string[];
  /** Liga a seleção em massa: a caixa em cada linha e a do cabeçalho. */
  aoSelecionar?: (ids: string[]) => void;
  aoClicarNaLinha?: (linha: T) => void;
  /** O tom de cada linha. É só reforço: o estado continua dito na linha, em sinal e palavra. */
  tomDaLinha?: (linha: T) => TomDaLinha | undefined;
  /** O id da linha em destaque: a do detalhe aberto. Pede o `idDaLinha`. */
  escolhida?: string;
  /** Os botões do fim da linha, que aparecem no hover e no foco. */
  acoesDaLinha?: (linha: T) => ReactNode;
  /** Os botões da linha ficam sempre à vista, não só no hover e no foco. */
  acoesSempreVisiveis?: boolean;
  /**
   * O que vai numa linha logo abaixo da linha, numa célula da largura toda (o detalhe, os itens). Devolver `null`
   * não desenha nada: a linha que expande é o app devolvendo o conteúdo só para as abertas (`BotaoDeExpandir`).
   */
  subLinha?: (linha: T) => ReactNode;
  /** O grupo da linha: a cada troca entre linhas seguidas sai uma linha de grupo. Os dados já vêm na ordem dos grupos. */
  grupoDaLinha?: (linha: T) => string;
  /** O conteúdo da linha de grupo; sem ele vai o nome do grupo. */
  cabecaDoGrupo?: (grupo: string, linhas: T[]) => ReactNode;
  /** Linhas a mais no pé (`<tr>` com `<td colSpan>`): totais que juntam colunas, subtotais. Vêm depois dos `footer`. */
  pe?: ReactNode;
  /** Mostra linhas de esqueleto no lugar dos dados. */
  carregando?: boolean;
  linhasDeEsqueleto?: number;
  /** O que aparece quando não há linha nenhuma. */
  vazio?: ReactNode;
  /** Linhas mais baixas. */
  densa?: boolean;
  /** A ordenação atual, quando quem ordena é o servidor. */
  ordenacao?: Ordenacao | null;
  /**
   * Lista paginada pelo servidor: passar isto desliga a ordenação no navegador. O clique no cabeçalho só avisa,
   * e o app pede a lista já ordenada (`null` tira a ordenação).
   */
  aoOrdenar?: (ordenacao: Ordenacao | null) => void;
};

/** A tabela do kit: ordena pelo cabeçalho, marca em massa e mostra as ações no hover. */
export function Tabela<T>({
  colunas,
  dados,
  idDaLinha,
  selecionadas,
  aoSelecionar,
  aoClicarNaLinha,
  tomDaLinha,
  escolhida,
  acoesDaLinha,
  acoesSempreVisiveis,
  subLinha,
  grupoDaLinha,
  cabecaDoGrupo,
  pe,
  carregando,
  linhasDeEsqueleto = 5,
  vazio,
  densa,
  ordenacao,
  aoOrdenar,
  className,
  ...resto
}: TabelaProps<T>) {
  const [ordemLocal, setOrdemLocal] = useState<SortingState>([]);
  const noServidor = aoOrdenar !== undefined;
  const ordemDoServidor = useMemo<SortingState>(() => (ordenacao ? [{ id: ordenacao.coluna, desc: ordenacao.desc }] : []), [ordenacao]);
  const ordem = noServidor ? ordemDoServidor : ordemLocal;
  const selecionavel = aoSelecionar !== undefined;
  const selecao = useMemo<RowSelectionState>(() => Object.fromEntries((selecionadas ?? []).map((id) => [id, true])), [selecionadas]);

  const tabela = useReactTable({
    data: dados,
    columns: colunas,
    state: { sorting: ordem, rowSelection: selecao },
    onSortingChange: (mudanca) => {
      const nova = typeof mudanca === "function" ? mudanca(ordem) : mudanca;
      if (!noServidor) return setOrdemLocal(nova);
      const primeira = nova[0];
      aoOrdenar(primeira ? { coluna: primeira.id, desc: primeira.desc } : null);
    },
    manualSorting: noServidor,
    onRowSelectionChange: (mudanca) => {
      const nova = typeof mudanca === "function" ? mudanca(selecao) : mudanca;
      aoSelecionar?.(Object.keys(nova).filter((id) => nova[id]));
    },
    enableRowSelection: selecionavel,
    getRowId: idDaLinha,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const colunasVisiveis = tabela.getVisibleLeafColumns();
  const totalDeColunas = colunasVisiveis.length + (selecionavel ? 1 : 0) + (acoesDaLinha ? 1 : 0);
  const linhas = tabela.getRowModel().rows;
  const temRodape = colunasVisiveis.some((coluna) => coluna.columnDef.footer !== undefined);

  // Ao fechar o detalhe (a escolhida some), o foco volta à linha que estava aberta, se não ficou em outro lugar.
  const tabelaRef = useRef<HTMLTableElement>(null);
  const escolhidaAntes = useRef(escolhida);
  useEffect(() => {
    const antes = escolhidaAntes.current;
    escolhidaAntes.current = escolhida;
    if (antes === undefined || escolhida !== undefined || !aoClicarNaLinha) return;
    const quadro = requestAnimationFrame(() => {
      const ativo = document.activeElement;
      if (ativo && ativo !== document.body && !tabelaRef.current?.contains(ativo)) return;
      tabelaRef.current?.querySelector<HTMLElement>(`tr[data-linha="${CSS.escape(antes)}"]`)?.focus();
    });
    return () => cancelAnimationFrame(quadro);
  }, [escolhida, aoClicarNaLinha]);

  return (
    <div className={cn("db-tablewrap", className)} {...resto}>
      <table ref={tabelaRef} className={cn("db-table", densa && "db-table--dense")} aria-busy={carregando || undefined}>
        <thead>
          {tabela.getHeaderGroups().map((grupo) => (
            <tr key={grupo.id}>
              {selecionavel && (
                <th className="w-11">
                  <label className="db-check">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todas"
                      checked={tabela.getIsAllRowsSelected()}
                      ref={(caixa) => {
                        if (caixa) caixa.indeterminate = tabela.getIsSomeRowsSelected();
                      }}
                      onChange={tabela.getToggleAllRowsSelectedHandler()}
                    />
                  </label>
                </th>
              )}
              {grupo.headers.map((cabeca) => {
                const coluna = cabeca.column;
                const ordenada = coluna.getIsSorted();
                const titulo = cabeca.isPlaceholder ? null : flexRender(coluna.columnDef.header, cabeca.getContext());
                return (
                  <th
                    key={cabeca.id}
                    colSpan={cabeca.colSpan}
                    className={cn(classeDaColuna(coluna.columnDef.meta), ordenada && "is-sorted")}
                    aria-sort={ordenada === "asc" ? "ascending" : ordenada === "desc" ? "descending" : undefined}
                  >
                    {coluna.getCanSort() && titulo !== null ? (
                      <button type="button" className="db-table__sort" onClick={coluna.getToggleSortingHandler()}>
                        {titulo}
                        {ordenada && <span aria-hidden>{ordenada === "asc" ? "↑" : "↓"}</span>}
                      </button>
                    ) : (
                      titulo
                    )}
                  </th>
                );
              })}
              {acoesDaLinha && (
                <th>
                  <span className="sr-only">Ações</span>
                </th>
              )}
            </tr>
          ))}
        </thead>
        <tbody>
          {carregando ? (
            Array.from({ length: linhasDeEsqueleto }, (_, i) => (
              <tr key={i} aria-hidden>
                {selecionavel && (
                  <td>
                    <span className="db-skel db-skel--circle size-5" />
                  </td>
                )}
                {colunasVisiveis.map((coluna, j) => (
                  <td
                    key={coluna.id}
                    className={cn(coluna.columnDef.meta?.fixa && "db-table__pin", coluna.columnDef.meta?.fixaADireita && "db-table__pin-r", coluna.columnDef.meta?.escondeNoCelular && "db-table__larga") || undefined}
                  >
                    {coluna.columnDef.meta?.numero ? (
                      <span className="db-skel ml-auto w-20" />
                    ) : (
                      <span className="db-skel" style={{ width: LARGURAS_DO_ESQUELETO[(i + j) % LARGURAS_DO_ESQUELETO.length] }} />
                    )}
                  </td>
                ))}
                {acoesDaLinha && <td />}
              </tr>
            ))
          ) : linhas.length === 0 ? (
            <tr className="db-table__empty">
              <td colSpan={totalDeColunas}>{vazio}</td>
            </tr>
          ) : (
            linhas.map((linha, indice) => {
              const tom = tomDaLinha?.(linha.original);
              const eAEscolhida = escolhida !== undefined && linha.id === escolhida;
              const grupo = grupoDaLinha?.(linha.original);
              const anterior = linhas[indice - 1];
              const abreGrupo = grupo !== undefined && (anterior === undefined || grupoDaLinha?.(anterior.original) !== grupo);
              const debaixo = subLinha?.(linha.original);
              return (
              <Fragment key={linha.id}>
              {grupo !== undefined && abreGrupo && (
                <tr className="db-table__group">
                  <th colSpan={totalDeColunas} scope="colgroup">
                    {cabecaDoGrupo
                      ? cabecaDoGrupo(grupo, linhas.filter((outra) => grupoDaLinha?.(outra.original) === grupo).map((outra) => outra.original))
                      : grupo}
                  </th>
                </tr>
              )}
              <tr
                data-linha={linha.id}
                className={cn(linha.getIsSelected() && "is-selected", eAEscolhida && "is-current", tom && TOM_DA_LINHA[tom], aoClicarNaLinha && "cursor-pointer")}
                aria-current={eAEscolhida || undefined}
                tabIndex={aoClicarNaLinha ? 0 : undefined}
                onClick={aoClicarNaLinha ? () => aoClicarNaLinha?.(linha.original) : undefined}
                onKeyDown={
                  aoClicarNaLinha
                    ? (e) => {
                        // Só o Enter na própria linha: o de um botão de dentro é dele.
                        if (e.key === "Enter" && e.target === e.currentTarget) aoClicarNaLinha?.(linha.original);
                      }
                    : undefined
                }
              >
                {selecionavel && (
                  <td onClick={(e) => e.stopPropagation()}>
                    <label className="db-check">
                      <input type="checkbox" aria-label="Selecionar" checked={linha.getIsSelected()} onChange={linha.getToggleSelectedHandler()} />
                    </label>
                  </td>
                )}
                {linha.getVisibleCells().map((celula) => (
                  <td key={celula.id} className={classeDaColuna(celula.column.columnDef.meta)}>
                    {flexRender(celula.column.columnDef.cell, celula.getContext())}
                  </td>
                ))}
                {acoesDaLinha && (
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className={cn("db-rowactions db-sm", acoesSempreVisiveis && "db-rowactions--sempre")}>{acoesDaLinha(linha.original)}</div>
                  </td>
                )}
              </tr>
              {debaixo !== undefined && debaixo !== null && debaixo !== false && (
                <tr className="db-table__sub">
                  <td colSpan={totalDeColunas}>{debaixo}</td>
                </tr>
              )}
              </Fragment>
              );
            })
          )}
        </tbody>
        {(temRodape || pe !== undefined) && !carregando && linhas.length > 0 && (
          <tfoot>
            {temRodape && tabela.getFooterGroups().map((grupo) => (
              <tr key={grupo.id}>
                {selecionavel && <td />}
                {grupo.headers.map((cabeca) => (
                  <td key={cabeca.id} colSpan={cabeca.colSpan} className={classeDaColuna(cabeca.column.columnDef.meta)}>
                    {cabeca.isPlaceholder ? null : flexRender(cabeca.column.columnDef.footer, cabeca.getContext())}
                  </td>
                ))}
                {acoesDaLinha && <td />}
              </tr>
            ))}
            {pe}
          </tfoot>
        )}
      </table>
    </div>
  );
}

export type BotaoDeExpandirProps = Omit<ComponentProps<"button">, "children"> & {
  aberta: boolean;
  aoAlternar: () => void;
  /** O nome para o leitor de tela; padrão "Mostrar detalhes". */
  rotulo?: string;
};

/** A seta da linha que expande: vai numa célula e abre a `subLinha` da `Tabela`. Não abre o detalhe da linha. */
export function BotaoDeExpandir({ aberta, aoAlternar, rotulo = "Mostrar detalhes", className, ...resto }: BotaoDeExpandirProps) {
  return (
    <button
      type="button"
      aria-expanded={aberta}
      aria-label={rotulo}
      className={cn("db-table__expand", aberta && "is-open", className)}
      onClick={(e) => {
        e.stopPropagation();
        aoAlternar();
      }}
      {...resto}
    >
      <ChevronRight aria-hidden />
    </button>
  );
}

export type CelulaComApoioProps = Omit<ComponentProps<"div">, "children"> & {
  titulo: ReactNode;
  /** A linha de baixo, menor e mais clara. */
  apoio?: ReactNode;
};

/** O conteúdo de uma célula em duas linhas: o título e, embaixo, o apoio. Vai no `cell` (ou no `footer`) da coluna. */
export function CelulaComApoio({ titulo, apoio, className, ...resto }: CelulaComApoioProps) {
  return (
    <div className={cn("db-cellsub", className)} {...resto}>
      <b>{titulo}</b>
      {apoio !== undefined && <span>{apoio}</span>}
    </div>
  );
}

/** A barra de cima da tabela: busca, filtros e ações. `db-toolbar__grow` no filho que estica. */
export function BarraDeFiltros({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-toolbar", className)} {...resto} />;
}

export type BarraDeLoteProps = ComponentProps<"div"> & {
  /** Quantas linhas estão marcadas; com zero a barra some. */
  quantidade: number;
  /** Troca o texto "N selecionadas". */
  texto?: ReactNode;
  /** Um resumo ao lado da contagem: a soma dos valores. */
  resumo?: ReactNode;
  /** `clara`: a barra no fundo da superfície, com borda, no lugar da pílula escura. */
  variante?: "escura" | "clara";
  /** Os filhos quebram linha quando não cabem (um bloco por termo), num cartão no lugar da pílula. */
  quebrar?: boolean;
};

/** A barra que flutua no pé da tabela enquanto há linhas marcadas. Os filhos são as ações (`Botao tamanho="p"`). */
export function BarraDeLote({ quantidade, texto, resumo, variante, quebrar, className, children, ...resto }: BarraDeLoteProps) {
  if (quantidade <= 0) return null;
  return (
    <div className="db-batchwrap">
      <div role="group" aria-label="Ações para as linhas selecionadas" className={cn("db-batch", variante === "clara" && "db-batch--clara", quebrar && "db-batch--quebra", className)} {...resto}>
        <b aria-live="polite">{texto ?? (quantidade === 1 ? "1 selecionada" : `${quantidade} selecionadas`)}</b>
        {resumo !== undefined && <span className="opacity-70">{resumo}</span>}
        {children}
      </div>
    </div>
  );
}

function paginasVisiveis(atual: number, ultima: number): (number | null)[] {
  if (ultima <= 5) return Array.from({ length: ultima }, (_, i) => i + 1);
  const inicio = Math.max(2, Math.min(atual - 1, ultima - 2));
  const fim = Math.min(ultima - 1, Math.max(atual + 1, 3));
  const meio = Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);
  // `null` é o salto ("…").
  return [1, ...(inicio > 2 ? [null] : []), ...meio, ...(fim < ultima - 1 ? [null] : []), ultima];
}

export type PaginacaoProps = ComponentProps<"div"> & {
  /** A página atual, a partir de 1. */
  pagina: number;
  /** O total de registros (não de páginas). */
  total: number;
  porPagina: number;
  aoMudar: (pagina: number) => void;
};

/** Os números do pé em pt-BR (1.234). */
const emPtBr = (numero: number) => numero.toLocaleString("pt-BR");

/** O pé da tabela: a faixa mostrada, as páginas e, à direita, "N por página" (ou os `children`). Com uma página só, sem os botões. */
export function Paginacao({ pagina, total, porPagina, aoMudar, className, children, ...resto }: PaginacaoProps) {
  const ultima = Math.max(1, Math.ceil(total / porPagina));
  const primeiro = (pagina - 1) * porPagina + 1;
  const ultimoDaPagina = Math.min(total, pagina * porPagina);
  return (
    <div className={cn("db-pager", className)} {...resto}>
      <span>{total === 0 ? "Nenhum registro" : `${emPtBr(primeiro)} a ${emPtBr(ultimoDaPagina)} de ${emPtBr(total)}`}</span>
      {ultima > 1 && (
      <nav className="db-pager__pages" aria-label="Páginas">
        <button type="button" aria-label="Página anterior" disabled={pagina <= 1} onClick={() => aoMudar(pagina - 1)}>
          <ChevronLeft aria-hidden />
        </button>
        {paginasVisiveis(pagina, ultima).map((numero, i) =>
          numero === null ? (
            <span key={`salto-${i}`} aria-hidden>
              …
            </span>
          ) : (
            <button
              key={numero}
              type="button"
              className={numero === pagina ? "is-on" : undefined}
              aria-label={`Página ${numero}`}
              aria-current={numero === pagina ? "page" : undefined}
              onClick={() => aoMudar(numero)}
            >
              {emPtBr(numero)}
            </button>
          ),
        )}
        <button type="button" aria-label="Próxima página" disabled={pagina >= ultima} onClick={() => aoMudar(pagina + 1)}>
          <ChevronRight aria-hidden />
        </button>
      </nav>
      )}
      <span>{children ?? `${emPtBr(porPagina)} por página`}</span>
    </div>
  );
}
