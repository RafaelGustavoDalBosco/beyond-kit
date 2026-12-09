import { Lock, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";
import { situacaoDoErro, textoDoErro } from "./erro";
import type { SituacaoDoErro } from "./erro";

export type VazioProps = Omit<ComponentProps<"div">, "title"> & {
  /** O ícone dentro do círculo. */
  icone?: ReactNode;
  titulo: ReactNode;
  /** `erro` quando o vazio é uma falha ("Não deu para carregar"). */
  tom?: "neutro" | "erro";
  /** O botão que tira a pessoa do vazio ("Novo projeto", "Limpar filtros", "Tentar de novo"). */
  acao?: ReactNode;
};

/** O vazio que leva à ação: sem dado ainda, sem resultado ou falha ao carregar. O texto vai nos filhos. */
export function Vazio({ icone, titulo, tom = "neutro", acao, className, children, ...resto }: VazioProps) {
  return (
    <div className={cn("db-empty", className)} {...resto}>
      {icone && (
        <span className={cn("db-empty__art", tom === "erro" && "db-empty__art--erro")} aria-hidden>
          {icone}
        </span>
      )}
      <h3 className="db-h3">{titulo}</h3>
      {children && <p>{children}</p>}
      {acao}
    </div>
  );
}

export type ErroDeCargaProps = Omit<VazioProps, "titulo" | "tom" | "acao"> & {
  /** Sem ele, o título da situação do `erro`: "Sem acesso" (403), "Disponível no plano" (402), senão "Não deu para carregar". */
  titulo?: ReactNode;
  /** Desenha o "Tentar de novo" (nunca no 403 nem no 402: tentar de novo não muda a resposta). */
  aoTentar?: () => void;
  /** A nova tentativa está correndo: o botão mostra o giro e não dispara de novo. */
  tentando?: boolean;
  /** O erro da carga: dá a situação (título, ícone, tom) e, sem filhos, a frase (`textoDoErro`). */
  erro?: unknown;
  /** O botão a mais, ao lado do "Tentar de novo", conforme a situação: o "Falar com o suporte" no `sistema`, o
   * "Contratar" no `plano`. A função recebe a situação; o que ela devolver vazio não aparece. */
  acaoExtra?: ReactNode | ((situacao: SituacaoDoErro) => ReactNode);
};

const TITULO: Partial<Record<SituacaoDoErro, string>> = { "sem-acesso": "Sem acesso", plano: "Disponível no plano" };

/** A falha ao carregar um bloco: o motivo vai nos filhos (ou sai do `erro`) e o botão tenta de novo. */
export function ErroDeCarga({ titulo, icone, aoTentar, tentando, erro, acaoExtra, children, ...resto }: ErroDeCargaProps) {
  const situacao = erro === undefined ? "erro" : situacaoDoErro(erro);
  const recusa = situacao === "sem-acesso" || situacao === "plano";
  const extra = typeof acaoExtra === "function" ? acaoExtra(situacao) : acaoExtra;
  const tentar = aoTentar && !recusa && (
    <Botao onClick={aoTentar} carregando={tentando}>
      Tentar de novo
    </Botao>
  );
  return (
    <Vazio
      tom={recusa ? "neutro" : "erro"}
      icone={icone ?? (recusa ? <Lock /> : <TriangleAlert />)}
      titulo={titulo ?? TITULO[situacao] ?? "Não deu para carregar"}
      acao={
        extra ? (
          <span className="db-rowx">
            {tentar}
            {extra}
          </span>
        ) : (
          tentar
        )
      }
      {...resto}
    >
      {children ?? (erro === undefined ? undefined : textoDoErro(erro))}
    </Vazio>
  );
}
