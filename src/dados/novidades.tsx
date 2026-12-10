import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { CabecaDoCartao, Cartao, CorpoDoCartao } from "./cartao";
import { Selo } from "./selo";

/** Os tipos do contrato de Novidades, na ordem em que as seções aparecem. */
export type TipoDaNovidade = "novo" | "melhoria" | "correcao";

/** Um item de uma versão, como o deploy grava. `chave` e `titulo` são do ticket e nunca aparecem: só o `texto`. */
export type ItemDaNovidade = {
  chave?: string;
  titulo?: string;
  tipo: TipoDaNovidade | (string & {});
  texto: string;
};

/** Uma versão publicada (`GET /novidades`). */
export type VersaoDasNovidades = {
  versao: string;
  /** A data da publicação, em ISO. */
  publicado_em: string;
  itens: ItemDaNovidade[];
};

const TIPOS: TipoDaNovidade[] = ["novo", "melhoria", "correcao"];

const ROTULOS: Record<TipoDaNovidade, ReactNode> = { novo: "Novidades", melhoria: "Melhorias", correcao: "Correções" };

const DATA = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" });

export type NovidadesProps = Omit<ComponentProps<"div">, "children"> & {
  /** As versões, da mais nova para a mais antiga (a ordem em que vêm é a da tela). */
  versoes: VersaoDasNovidades[];
  /** A versão no ar (`GET /versao`): o cartão dela leva o selo "Versão atual". */
  versaoAtual?: string;
  /** Troca o nome das seções (o app que tem os rótulos no servidor). */
  rotulos?: Partial<Record<TipoDaNovidade, ReactNode>>;
  /** Escreve a data da publicação; sem ele, "9 de dezembro de 2026". */
  formatarData?: (publicadoEm: string) => ReactNode;
  /** O que vai embaixo do último cartão (a `Paginacao` num `Cartao`). */
  pe?: ReactNode;
};

/** O conteúdo da tela de Novidades: um cartão por versão, com a data, o selo da versão atual e os itens em Novidades,
 * Melhorias e Correções (seção sem item não aparece; item de outro tipo não aparece). Recebe os dados prontos; a
 * carga, o erro, o vazio e a faixa da tela ficam com o app. */
export function Novidades({ versoes, versaoAtual, rotulos, formatarData, pe, className, ...resto }: NovidadesProps) {
  return (
    <div className={cn("db-novidades", className)} {...resto}>
      {versoes.map((v) => {
        const grupos = TIPOS.map((tipo) => ({ tipo, itens: v.itens.filter((i) => i.tipo === tipo) })).filter((g) => g.itens.length > 0);
        return (
          <Cartao key={v.versao} asChild>
            <section aria-label={`Versão ${v.versao}`}>
              <CabecaDoCartao
                titulo={<span className="db-novidades__versao">{v.versao}</span>}
                apoio={formatarData ? formatarData(v.publicado_em) : DATA.format(new Date(v.publicado_em))}
                acoes={
                  v.versao === versaoAtual ? (
                    <Selo tom="ok" sinal="●">
                      Versão atual
                    </Selo>
                  ) : undefined
                }
              />
              {grupos.length > 0 && (
                <CorpoDoCartao className="db-novidades__corpo">
                  {grupos.map((g) => (
                    <div key={g.tipo}>
                      <h4 className="db-label">{rotulos?.[g.tipo] ?? ROTULOS[g.tipo]}</h4>
                      <ul className="db-novidades__itens">
                        {g.itens.map((item, n) => (
                          <li key={n}>{item.texto}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </CorpoDoCartao>
              )}
            </section>
          </Cartao>
        );
      })}
      {pe}
    </div>
  );
}
