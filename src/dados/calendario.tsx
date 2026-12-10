import { useMemo } from "react";
import type { ComponentProps, CSSProperties } from "react";

import { cn } from "../lib/cn";

const TOM = { acao: "", atencao: "db-cal__ev--warn", ok: "db-cal__ev--ok", ouro: "db-cal__ev--accent", neutro: "db-cal__ev--neutro" } as const;

export type TomDoEvento = keyof typeof TOM;

export type EventoDoCalendario = {
  id: string;
  /** O dia do evento (a hora é ignorada; se importa, vai no título: "14:30 Contabilidade"). */
  dia: Date;
  titulo: string;
  /** Sem ele, o tom de ação. `neutro` é o evento que não pede nada (o pendente, o cancelado): o sinal no título diz qual. */
  tom?: TomDoEvento;
  /** A cor que o app guarda para o evento (a do projeto): sai como uma barra na ponta, sem trocar o tom. */
  cor?: string;
};

export type CalendarioProps<E extends EventoDoCalendario> = Omit<ComponentProps<"div">, "children"> & {
  /** Qualquer dia do mês mostrado. */
  mes: Date;
  eventos?: E[];
  aoClicarNoDia?: (dia: Date) => void;
  aoClicarNoEvento?: (evento: E) => void;
  /** O dia em destaque na grade: o que a tela mostra ao lado. */
  diaEscolhido?: Date;
  /** Quantos eventos cabem em cada dia; o resto vira "+N". */
  maximoPorDia?: number;
  aoDuploCliqueNoDia?: (dia: Date) => void;
};

const DIA_DA_SEMANA = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const DIA_POR_EXTENSO = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" });

// 01/01/2024 caiu numa segunda: dali saem os sete nomes, na ordem da grade.
const DIAS_DA_SEMANA = Array.from({ length: 7 }, (_, i) => DIA_DA_SEMANA.format(new Date(2024, 0, 1 + i)).replace(".", ""));

function chave(dia: Date) {
  return `${dia.getFullYear()}-${dia.getMonth()}-${dia.getDate()}`;
}

/** A grade do mês, de segunda a domingo, com os eventos de cada dia. O título e a troca de mês ficam com a tela. */
export function Calendario<E extends EventoDoCalendario>({
  mes,
  eventos,
  aoClicarNoDia,
  aoClicarNoEvento,
  diaEscolhido,
  maximoPorDia,
  aoDuploCliqueNoDia,
  className,
  ...resto
}: CalendarioProps<E>) {
  const ano = mes.getFullYear();
  const indiceDoMes = mes.getMonth();

  const dias = useMemo(() => {
    // Quantos dias do mês anterior aparecem antes do dia 1, com a semana começando na segunda.
    const antes = (new Date(ano, indiceDoMes, 1).getDay() + 6) % 7;
    const diasNoMes = new Date(ano, indiceDoMes + 1, 0).getDate();
    const celulas = Math.ceil((antes + diasNoMes) / 7) * 7;
    return Array.from({ length: celulas }, (_, i) => new Date(ano, indiceDoMes, 1 - antes + i));
  }, [ano, indiceDoMes]);

  const porDia = useMemo(() => {
    const mapa = new Map<string, E[]>();
    for (const evento of eventos ?? []) {
      const k = chave(evento.dia);
      const lista = mapa.get(k);
      if (lista) lista.push(evento);
      else mapa.set(k, [evento]);
    }
    return mapa;
  }, [eventos]);

  const hoje = chave(new Date());
  const escolhido = diaEscolhido ? chave(diaEscolhido) : null;

  return (
    <div className={cn("db-cal", className)} {...resto}>
      {DIAS_DA_SEMANA.map((nome) => (
        <div key={nome} className="db-cal__dow db-label">
          {nome}
        </div>
      ))}
      {dias.map((dia) => {
        const k = chave(dia);
        const eHoje = k === hoje;
        const eOEscolhido = k === escolhido;
        const doDia = porDia.get(k) ?? [];
        const aMostra = maximoPorDia !== undefined ? doDia.slice(0, maximoPorDia) : doDia;
        const aMais = doDia.length - aMostra.length;
        return (
          <div
            key={k}
            className={cn("db-cal__day", dia.getMonth() !== indiceDoMes && "is-out", eHoje && "is-today", eOEscolhido && "is-chosen", aoClicarNoDia && "cursor-pointer")}
            onClick={aoClicarNoDia ? () => aoClicarNoDia?.(dia) : undefined}
            onDoubleClick={aoDuploCliqueNoDia ? () => aoDuploCliqueNoDia?.(dia) : undefined}
          >
            <b aria-current={eHoje ? "date" : undefined}>
              {aoClicarNoDia ? (
                // O clique do mouse vale no dia inteiro; este botão é o caminho do teclado.
                <button
                  type="button"
                  className="db-cal__num"
                  aria-label={DIA_POR_EXTENSO.format(dia) + (eHoje ? ", hoje" : "")}
                  aria-pressed={diaEscolhido ? eOEscolhido : undefined}
                >
                  {dia.getDate()}
                </button>
              ) : (
                dia.getDate()
              )}
            </b>
            {aMostra.map((evento) => {
              const classe = cn("db-cal__ev", TOM[evento.tom ?? "acao"], evento.cor && "db-cal__ev--cor");
              const estilo = evento.cor ? ({ "--db-cor": evento.cor } as CSSProperties) : undefined;
              return aoClicarNoEvento ? (
                <button
                  key={evento.id}
                  type="button"
                  className={classe}
                  style={estilo}
                  title={evento.titulo}
                  onClick={(e) => {
                    e.stopPropagation();
                    aoClicarNoEvento?.(evento);
                  }}
                  // O duplo clique no evento não é o do dia.
                  onDoubleClick={(e) => e.stopPropagation()}
                >
                  {evento.titulo}
                </button>
              ) : (
                <span key={evento.id} className={classe} style={estilo} title={evento.titulo}>
                  {evento.titulo}
                </span>
              );
            })}
            {aMais > 0 && (
              <span className="db-cal__more" aria-label={aMais === 1 ? "mais 1 evento" : `mais ${aMais} eventos`}>
                +{aMais}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
