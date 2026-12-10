// O detalhe de um registro dentro de uma tela (o cliente, o contrato, o repositório), com a pilha em memória:
// o que abre de dentro dele entra na pilha do mesmo modal, nunca um modal por cima.
// A ficha que abre de qualquer tela, com a pilha na URL, é a `PilhaDeFichas`.

import { useCallback, useId, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { BarraDaPilha, CabecaDoModal, CorpoDoModal, Modal, PeDoModal } from "./modal";
import type { ModalProps, NomesDaPilha } from "./modal";

/** A pilha do detalhe de uma tela: `abrir` abre do zero (a linha da lista), `empilhar` abre de dentro do detalhe. */
export function useDetalhe<T>() {
  const [pilha, setPilha] = useState<T[]>([]);
  const abrir = useCallback((item: T) => setPilha([item]), []);
  const empilhar = useCallback((item: T) => setPilha((p) => [...p, item]), []);
  const voltar = useCallback(() => setPilha((p) => p.slice(0, -1)), []);
  /** Salta para um nível da trilha (0 é o primeiro): o `aoIrPara` do `Detalhe`. */
  const irPara = useCallback((nivel: number) => setPilha((p) => p.slice(0, nivel + 1)), []);
  const fechar = useCallback(() => setPilha([]), []);
  return { pilha, topo: pilha.at(-1), aberto: pilha.length > 0, abrir, empilhar, voltar, irPara, fechar };
}

export type DetalheProps = Omit<ModalProps, "aberto" | "rotulo"> & {
  /** Sem ele, o modal está aberto enquanto estiver montado (`{topo && <Detalhe …>}`). */
  aberto?: boolean;
  icone?: ReactNode;
  titulo: ReactNode;
  /** A linha pequena acima do título (de onde o registro vem: o projeto, o cliente). */
  contexto?: ReactNode;
  /** A linha menor embaixo do título. */
  apoio?: ReactNode;
  /** Os selos do registro (estado, chave), embaixo do título. */
  selos?: ReactNode;
  /** Os botões do registro, no alto do corpo, à direita. */
  acoes?: ReactNode;
  /** O caminho da pilha até aqui (o nome de cada nível); com mais de um, aparece a trilha e o voltar. */
  trilha?: ReactNode[];
  aoVoltar?: () => void;
  /** Os níveis de antes da trilha saltam direto para aquele nível (o `irPara` do `useDetalhe`). */
  aoIrPara?: (nivel: number) => void;
  /** Os nomes do tipo do registro na barra ("Nota anterior", "Próxima nota", "nota"). */
  nomes?: NomesDaPilha;
  /** O "N de M" dentro da lista de onde o registro veio, com a anterior (K) e a próxima (J). */
  posicao?: number;
  total?: number;
  aoAnterior?: () => void;
  aoProxima?: () => void;
  /** O pé do modal: as ações de salvar, à direita. */
  pe?: ReactNode;
};

/** O modal do detalhe de um registro: trilha da pilha, título com selos, ações e o corpo. */
export function Detalhe({ aberto = true, icone, titulo, contexto, apoio, selos, acoes, trilha, aoVoltar, aoIrPara, nomes, posicao, total, aoAnterior, aoProxima, pe, children, ...resto }: DetalheProps) {
  const comBarra = (trilha && trilha.length > 1) || posicao !== undefined;
  return (
    <Modal aberto={aberto} {...resto}>
      {comBarra && (
        <BarraDaPilha trilha={trilha ?? []} aoVoltar={trilha && trilha.length > 1 ? aoVoltar : undefined} aoIrPara={aoIrPara} nomes={nomes} posicao={posicao} total={total} aoAnterior={aoAnterior} aoProxima={aoProxima} />
      )}
      <CabecaDoModal
        icone={icone}
        contexto={contexto}
        titulo={titulo}
        apoio={
          (apoio || selos) && (
            <>
              {apoio}
              {selos && <span className="db-rowx db-detalhe__selos">{selos}</span>}
            </>
          )
        }
      />
      <CorpoDoModal>
        {acoes && <div className="db-rowx db-detalhe__acoes">{acoes}</div>}
        {children}
      </CorpoDoModal>
      {pe && <PeDoModal>{pe}</PeDoModal>}
    </Modal>
  );
}

export type SecaoDoDetalheProps = ComponentProps<"div"> & {
  rotulo: ReactNode;
  /** Quantos itens a seção tem, ao lado do rótulo. */
  contagem?: ReactNode;
  /** As ações da seção, à direita do rótulo (o "Editar" do bloco; botões `fantasma` ou `link` em tamanho `p`). */
  acoes?: ReactNode;
};

/** Um bloco do detalhe com rótulo (e contagem); depois de outro bloco, um fio separa os dois. */
export function SecaoDoDetalhe({ rotulo, contagem, acoes, className, children, ...resto }: SecaoDoDetalheProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn("db-detsec", className)} {...resto}>
      <div className="db-detsec__head">
        <span id={id} className="db-label">{rotulo}</span>
        {contagem !== undefined && contagem !== null && <span className="db-count">{contagem}</span>}
        {acoes && <div className="db-detsec__acoes">{acoes}</div>}
      </div>
      {children}
    </div>
  );
}

/** As propriedades de um registro numa linha só, em cima das abas da ficha (estado, prioridade, prazo); o `fim` vai à
 * direita (o progresso). Com `campos`, cada propriedade vira um campo: o rótulo em cima e o valor numa caixa com borda,
 * tracejada quando vazio, em grade. */
export function LinhaDePropriedades({ fim, campos, className, children, ...resto }: ComponentProps<"div"> & { fim?: ReactNode; campos?: boolean }) {
  return (
    <div className={cn("db-props", campos && "db-props--campos", className)} {...resto}>
      {children}
      {fim && <span className="db-props__fim">{fim}</span>}
    </div>
  );
}

/** Uma propriedade da `LinhaDePropriedades`: o rótulo discreto e o valor (um campo editado no lugar). */
export function Propriedade({ rotulo, className, children, ...resto }: ComponentProps<"span"> & { rotulo: ReactNode }) {
  return (
    <span className={cn("db-props__item", className)} {...resto}>
      <span>{rotulo}</span>
      {children}
    </span>
  );
}
