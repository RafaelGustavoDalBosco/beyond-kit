// As fichas: o detalhe de um registro que abre de qualquer tela, por cima dela, com a pilha na URL
// (?ficha=tarefa:123). A pilha é a do `usePilha`; aqui ficam o registro dos tipos e o modal que os mostra.
// O núcleo não conhece roteador: o `useFichas` pronto mora em `@dalbosco/kit/tanstack`.

import { useMemo } from "react";
import type { ReactNode } from "react";

import { BarraDaPilha, CabecaDoModal, CorpoDoModal, Modal } from "./modal";
import type { ModalProps } from "./modal";
import type { Pilha } from "./pilha";

export type Ficha<T extends string = string> = { tipo: T; id: string };

export type DefinicaoDaFicha = {
  /** O nome do tipo ("Tarefa"), usado enquanto o título carrega. */
  rotulo: string;
  /** O título no cabeçalho do modal e o nome na trilha. */
  titulo?: (id: string) => ReactNode;
  /** Embaixo do título: a chave, o estado. */
  selos?: (id: string) => ReactNode;
  /** Os botões do alto, à direita. */
  acoes?: (id: string) => ReactNode;
  /** O corpo da ficha. */
  render: (id: string) => ReactNode;
  /** "abas": a ficha grande (a tarefa). Modal de 1040px com altura fixa, as ações no cabeçalho, ao lado do X, e o
   * `render` devolve um `Abas` que ocupa o corpo: a lista de abas fica parada e só o painel aberto rola. */
  forma?: "abas";
};

export type RegistroDeFichas<T extends string = string> = Record<T, DefinicaoDaFicha>;

export type Fichas = {
  /** A ficha do topo, a que o modal mostra; undefined com o modal fechado. */
  ficha: Ficha | undefined;
  /** Todas, da primeira ao topo (a trilha do modal). */
  fichas: Ficha[];
  /** Abre do zero, de fora do modal (a linha de uma lista). */
  abrir: (ficha: Ficha) => void;
  /** Abre por cima, de dentro do modal. */
  empilhar: (ficha: Ficha) => void;
  voltar: () => void;
  /** Salta para um nível da trilha (0 é a primeira). */
  irPara?: (nivel: number) => void;
  fechar: () => void;
};

const escrever = (f: Ficha) => `${f.tipo}:${f.id}`;

function ler(valor: string): Ficha {
  const corte = valor.indexOf(":");
  return corte < 0 ? { tipo: valor, id: "" } : { tipo: valor.slice(0, corte), id: valor.slice(corte + 1) };
}

/** Monta o `useFichas` em cima do `usePilha` do adaptador: cada ficha é `tipo:id` na pilha. */
export function criarUseFichas(usePilha: () => Pilha): () => Fichas {
  return function useFichas() {
    const pilha = usePilha();
    return useMemo<Fichas>(
      () => ({
        ficha: pilha.ficha ? ler(pilha.ficha) : undefined,
        fichas: pilha.fichas.map(ler),
        abrir: (f: Ficha) => pilha.abrir(escrever(f)),
        empilhar: (f: Ficha) => pilha.empilhar(escrever(f)),
        voltar: pilha.voltar,
        irPara: pilha.irPara,
        fechar: pilha.fechar,
      }),
      [pilha],
    );
  };
}

export type PilhaDeFichasProps = Omit<ModalProps, "aberto" | "aoFechar" | "rotulo" | "children"> & {
  /** O que o app sabe mostrar: uma definição por tipo de ficha. */
  fichas: RegistroDeFichas;
  /** O `useFichas` do adaptador (`@dalbosco/kit/tanstack`). */
  useFichas: () => Fichas;
};

/** O modal das fichas: um só, com a trilha da pilha no alto. Vai uma vez na casca. */
export function PilhaDeFichas({ fichas: registro, useFichas, tamanho = "g", ...resto }: PilhaDeFichasProps) {
  const { ficha, fichas, voltar, irPara, fechar } = useFichas();
  const definicoes: Record<string, DefinicaoDaFicha | undefined> = registro;
  const def = ficha ? definicoes[ficha.tipo] : undefined;
  if (!ficha || !def) return null;
  const nome = (f: Ficha) => {
    const d = definicoes[f.tipo];
    return d?.titulo ? d.titulo(f.id) : `${d?.rotulo ?? f.tipo} ${f.id}`;
  };
  const selos = def.selos && <span className="db-rowx db-detalhe__selos">{def.selos(ficha.id)}</span>;
  if (def.forma === "abas")
    return (
      <Modal aberto aoFechar={fechar} tamanho="xg" alto {...resto}>
        {fichas.length > 1 && <BarraDaPilha trilha={fichas.map(nome)} aoVoltar={voltar} aoIrPara={irPara} />}
        <CabecaDoModal titulo={nome(ficha)} apoio={selos} acoes={def.acoes?.(ficha.id)} />
        <CorpoDoModal abas>{def.render(ficha.id)}</CorpoDoModal>
      </Modal>
    );
  return (
    <Modal aberto aoFechar={fechar} tamanho={tamanho} {...resto}>
      {fichas.length > 1 && <BarraDaPilha trilha={fichas.map(nome)} aoVoltar={voltar} aoIrPara={irPara} />}
      <CabecaDoModal titulo={nome(ficha)} apoio={def.selos && <span className="db-rowx db-detalhe__selos">{def.selos(ficha.id)}</span>} />
      <CorpoDoModal>
        {def.acoes && <div className="db-rowx db-detalhe__acoes">{def.acoes(ficha.id)}</div>}
        {def.render(ficha.id)}
      </CorpoDoModal>
    </Modal>
  );
}
