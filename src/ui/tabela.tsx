"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnMeta,
  type RowData,
} from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Fragment, useState, type ReactNode } from "react";

import { cn } from "../lib/cn";

import { Botao } from "./botao";
import { Carregando, SemValorCompacto } from "./estados";
import { Paginacao } from "./mestre-detalhe";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Número ou código: algarismos alinhados e à direita (o `.num`). */
    numero?: boolean;
    /** A coluna que fica com a sobra da largura. Não leve `esconderAbaixo` nela: abaixo do breakpoint a sobra fica sem dono. */
    principal?: boolean;
    /** Texto de várias linhas: quebra, alinhado ao topo. */
    quebra?: boolean;
    /** Presa à esquerda quando a tabela rola de lado (o nome, numa tabela larga). */
    fixa?: boolean;
    /** Some abaixo do breakpoint (a coluna secundária no celular). */
    esconderAbaixo?: "sm" | "md" | "lg";
    /** Alinhada ao centro (um ícone, um selo). */
    centro?: boolean;
  }
}

// Classes literais por breakpoint, para o Tailwind achar.
const ESCONDER = { sm: "hidden sm:table-cell", md: "hidden md:table-cell", lg: "hidden lg:table-cell" } as const;

// O que vale igual no th, no td e no rodapé de uma coluna: número à direita, some abaixo do breakpoint e centraliza.
function classeDaColuna(meta: ColumnMeta<any, any> | undefined) {
  return cn(meta?.numero && "num numero",meta?.esconderAbaixo && ESCONDER[meta.esconderAbaixo], meta?.centro && "text-center");
}

// Sem dados, sempre o mesmo array: um novo a cada render faz o TanStack recalcular as linhas e re-renderizar em laço.
const SEM_DADOS: never[] = [];

export type Pagina = { page: number; page_size: number; total: number };

/** O texto da célula e, embaixo, a linha pequena de apoio (o nome e o e-mail, o produto e o código). As duas linhas
 * cortam com reticências na coluna `principal`; na coluna `numero`, as duas vão à direita. Sem `apoio`, só o texto. */
export function CelulaComApoio({ children, apoio, className }: { children: ReactNode; apoio?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5 leading-tight", className)}>
      <span className="truncate">{children}</span>
      {apoio && <span className="truncate text-apoio text-texto-apoio">{apoio}</span>}
    </div>
  );
}

// A célula editável: o `Campo` na altura de 36px e na letra da tabela, sem encolher abaixo de 96px; na coluna
// `numero`, o algarismo vai à direita, tabular, como o da célula de leitura.
const CELULA_EDITAVEL = "py-1.5 [&_.input]:min-w-24 [&_.input]:text-tabela";
const NUMERO_EDITAVEL = "[&_.input]:text-right [&_.input]:tabular-nums";

/**
 * A tabela da casa (`.table`), densa: o título da coluna em 12px apagado, que nunca quebra linha, as linhas separadas
 * pelo fio suave, números tabulares à direita, hover na linha e sem zebra; a linha inteira é clicável quando abre a
 * ficha. `classeDaLinha` marca a linha (a inativa apagada, a atrasada); `escolhida` diz qual está aberta
 * (`.is-selecionada`: o azul claro da seleção); `grupo` abre uma faixa de título quando o valor muda de uma linha para a outra (os dados
 * chegam ordenados); o `footer` das colunas vira o rodapé (o total). `expandir` dá à linha um botão que abre embaixo
 * dela o detalhe (uma sub-tabela); `podeAbrir` diz quais linhas abrem a ficha; `atributosDaLinha` põe data-*, aria-*
 * ou id no <tr>. `idDaLinha` dá a chave de cada linha: com ela, as linhas abertas do `expandir` seguem abertas quando
 * `dados` muda (o "Carregar mais", um refetch); sem ela, a chave é a posição e elas fecham. `densa` é a tabela curta
 * dentro de uma ficha (os tributos do item): menos respiro e o `SemValor` como um ponto. Com `pagina`, a `Paginacao`
 * vai no pé; `tamanhosDaPagina` e `aoMudarTamanhoDaPagina` ligam o "Por página".
 *
 * Dentro do modal: `contorno` é a tabela curta sem a superfície de página (o fio em volta, de canto grande, o
 * cabeçalho no tom de apoio e as pontas de 12px); `editavel` é a tabela de digitação, com o `Campo` do kit nas células
 * (a linha não acende sob o mouse, o campo cabe na linha e, na coluna `numero`, digita à direita; cada campo leva o
 * `aria-label` da coluna e da linha). `totais` faz do rodapé a linha dos totais: peso forte e o fio mais marcado em cima.
 */
export function Tabela<T>({
  dados,
  colunas,
  aoAbrir,
  carregando,
  pagina,
  aoMudarPagina,
  tamanhosDaPagina,
  aoMudarTamanhoDaPagina,
  vazio,
  classeDaLinha,
  escolhida,
  grupo,
  expandir,
  podeAbrir,
  atributosDaLinha,
  idDaLinha,
  densa,
  contorno,
  editavel,
  totais,
}: {
  dados: T[] | undefined;
  colunas: ColumnDef<T, any>[];
  aoAbrir?: (linha: T) => void;
  carregando?: boolean;
  pagina?: Pagina;
  aoMudarPagina?: (page: number) => void;
  tamanhosDaPagina?: number[];
  aoMudarTamanhoDaPagina?: (page_size: number) => void;
  vazio?: ReactNode;
  classeDaLinha?: (linha: T) => string | false | undefined;
  escolhida?: (linha: T) => boolean;
  grupo?: (linha: T) => ReactNode;
  expandir?: (linha: T) => ReactNode | null;
  podeAbrir?: (linha: T) => boolean;
  atributosDaLinha?: (linha: T) => Record<string, string | number | boolean | undefined>;
  idDaLinha?: (linha: T) => string;
  densa?: boolean;
  /** A tabela curta dentro do modal: o fio em volta no lugar da superfície de página. */
  contorno?: boolean;
  /** As células levam o `Campo` do kit (a tabela de digitação). */
  editavel?: boolean;
  /** O rodapé (o `footer` das colunas) é a linha dos totais: peso forte e o fio mais marcado em cima. */
  totais?: boolean;
}) {
  const tabela = useReactTable({
    data: dados ?? SEM_DADOS,
    columns: colunas,
    getCoreRowModel: getCoreRowModel(),
    getRowId: idDaLinha ? (linha) => idDaLinha(linha) : undefined,
  });
  const [abertas, setAbertas] = useState<Set<string>>(() => new Set());
  // Dados novos (outra página, outro filtro): sem `idDaLinha` as linhas abertas fecham, porque a chave é a posição.
  const [dadosDasAbertas, setDadosDasAbertas] = useState(dados);
  if (!idDaLinha && dados !== dadosDasAbertas) {
    setDadosDasAbertas(dados);
    setAbertas(new Set());
  }
  const largura = tabela.getVisibleLeafColumns().length + (aoAbrir ? 1 : 0) + (expandir ? 1 : 0);
  const comRodape = tabela.getAllLeafColumns().some((c) => c.columnDef.footer);
  const linhas = tabela.getRowModel().rows;
  // As pontas da linha encostam no respiro da caixa (18px); as colunas do expandir e da seta ficam com o delas.
  // No contorno, as pontas encostam no fio, mais perto (12px), como na densa.
  const pontas = densa
    ? "py-2 first:pl-3 last:pr-3"
    : contorno
      ? "first:pl-3 last:pr-3"
      : "first:pl-[18px] last:pr-[18px]";
  // O cabeçalho no contorno fica no tom de apoio, para separar do corpo dentro do fio.
  const fundoDaCabeca = contorno ? "bg-sub" : "bg-ficha";
  // O fio de cima do rodapé: o da linha dos totais é o mais marcado.
  const fioDoRodape = cn("border-t border-b-0", totais ? "border-borda-forte" : "border-borda");

  // Abre ou fecha o detalhe de uma linha.
  const alternar = (id: string) =>
    setAbertas((atual) => {
      const nova = new Set(atual);
      if (nova.has(id)) nova.delete(id);
      else nova.add(id);
      return nova;
    });

  return (
    <div className="flex flex-col">
      <div className={cn("overflow-x-auto", contorno && "rounded-g border border-borda")}>
        <SemValorCompacto.Provider value={!!densa}>
          <table className="table [&>tbody>tr:last-child>td]:border-b-0">
            <thead>
              {tabela.getHeaderGroups().map((g) => (
                <tr key={g.id}>
                  {expandir && <th className={cn("sticky top-0 w-8", fundoDaCabeca)} />}
                  {g.headers.map((h) => (
                    <th
                      key={h.id}
                      className={cn(
                        "sticky top-0 whitespace-nowrap",
                        fundoDaCabeca,
                        pontas,
                        densa && "py-1.5",
                        h.column.columnDef.meta?.principal && "w-full",
                        h.column.columnDef.meta?.fixa && "left-0 z-10",
                        classeDaColuna(h.column.columnDef.meta),
                      )}
                    >
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </th>
                  ))}
                  {aoAbrir && <th className={cn("sticky top-0 w-8", fundoDaCabeca)} />}
                </tr>
              ))}
            </thead>
            <tbody>
              {!carregando &&
                linhas.map((r, i) => {
                  const titulo = grupo?.(r.original);
                  const anterior = linhas[i - 1];
                  const novoGrupo = grupo && (!anterior || titulo !== grupo(anterior.original));
                  const clicavel = !!aoAbrir && (podeAbrir?.(r.original) ?? true);
                  const detalhe = expandir?.(r.original) ?? null;
                  const aberta = detalhe !== null && abertas.has(r.id);
                  const daVez = !!escolhida?.(r.original);
                  return (
                    <Fragment key={r.id}>
                      {novoGrupo && (
                        <tr>
                          {/* a faixa do grupo é título em frase, não o cabeçalho em caixa alta */}
                          <th
                            colSpan={largura}
                            scope="colgroup"
                            className={cn(
                              "border-b-borda-suave bg-mesa py-1.5 text-apoio font-forte text-texto-apoio",
                              pontas,
                            )}
                          >
                            {titulo}
                          </th>
                        </tr>
                      )}
                      <tr
                        // antes do spread: o `aria-current` que o app manda por `atributosDaLinha` ganha
                        aria-current={daVez || undefined}
                        {...atributosDaLinha?.(r.original)}
                        onClick={clicavel ? () => aoAbrir?.(r.original) : undefined}
                        className={cn(
                          "group",
                          clicavel && "cursor-pointer",
                          // na tabela de digitação a linha não acende: o que acende é o campo
                          editavel && "hover:bg-transparent",
                          // a escolhida não muda sob o mouse: o utilitário ganha do hover do `.table`
                          daVez && "is-selecionada bg-acao-100",
                          classeDaLinha?.(r.original),
                        )}
                      >
                        {expandir && (
                          <td className="w-8 pr-0 pl-2">
                            {detalhe !== null && (
                              <Botao
                                tipo="fantasma"
                                tamanho="icone-sm"
                                aria-expanded={aberta}
                                aria-label={aberta ? "Esconder detalhes" : "Mostrar detalhes"}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  alternar(r.id);
                                }}
                              >
                                <ChevronDown className={cn("transition-transform", !aberta && "-rotate-90")} />
                              </Botao>
                            )}
                          </td>
                        )}
                        {r.getVisibleCells().map((c) => (
                          <td
                            key={c.id}
                            className={cn(
                              "whitespace-nowrap",
                              pontas,
                              c.column.columnDef.meta?.principal && "max-w-0 truncate whitespace-normal",
                              c.column.columnDef.meta?.quebra && "align-top whitespace-normal",
                              c.column.columnDef.meta?.fixa &&
                                cn("sticky left-0 z-[1]", daVez ? "bg-acao-100" : cn("bg-ficha", !editavel && "group-hover:bg-hover")),
                              classeDaColuna(c.column.columnDef.meta),
                              editavel && cn(CELULA_EDITAVEL, c.column.columnDef.meta?.numero && NUMERO_EDITAVEL),
                            )}
                          >
                            {flexRender(c.column.columnDef.cell, c.getContext())}
                          </td>
                        ))}
                        {aoAbrir && (
                          <td className="w-8 pr-3 pl-0 text-texto-apoio">
                            {clicavel && (
                              <ChevronRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                            )}
                          </td>
                        )}
                      </tr>
                      {aberta && (
                        <tr className="hover:bg-transparent">
                          <td colSpan={largura} className="bg-mesa p-0">
                            {detalhe}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
            </tbody>
            {comRodape && !carregando && (
              <tfoot>
                {tabela.getFooterGroups().map((g) => (
                  <tr key={g.id}>
                    {expandir && <td className={fioDoRodape} />}
                    {g.headers.map((h) => (
                      <td
                        key={h.id}
                        className={cn(
                          fioDoRodape,
                          totais ? "font-forte" : "font-medio",
                          "whitespace-nowrap",
                          pontas,
                          classeDaColuna(h.column.columnDef.meta),
                        )}
                      >
                        {h.isPlaceholder ? null : flexRender(h.column.columnDef.footer, h.getContext())}
                      </td>
                    ))}
                    {aoAbrir && <td className={fioDoRodape} />}
                  </tr>
                ))}
              </tfoot>
            )}
          </table>
        </SemValorCompacto.Provider>
        {carregando && <Carregando forma="tabela" linhas={5} />}
        {!carregando && dados?.length === 0 && vazio && <div className="px-[18px] py-7 text-center text-texto-apoio">{vazio}</div>}
      </div>
      {pagina && aoMudarPagina && (
        <Paginacao
          page={pagina.page}
          page_size={pagina.page_size}
          total={pagina.total}
          aoMudar={aoMudarPagina}
          tamanhos={tamanhosDaPagina}
          aoMudarTamanho={aoMudarTamanhoDaPagina}
        />
      )}
    </div>
  );
}
