import { CircleCheck, Info, OctagonX, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import type { CSSProperties, ComponentProps } from "react";
import { createPortal } from "react-dom";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";
import { textoDoErro } from "./erro";

export type TipoDoAviso = "sucesso" | "erro" | "info";

export type OpcoesDoAviso = {
  /** A segunda linha, menor ("Nubank · R$ 1.240,00"). */
  detalhe?: string;
  /** O botão do aviso (o Desfazer). Clicar fecha o aviso. */
  acao?: { rotulo: string; aoClicar: () => void };
  /** Em ms; o padrão é 5s, e 8s para erro ou aviso com ação. */
  duracao?: number;
};

type Aviso = OpcoesDoAviso & { id: number; tipo: TipoDoAviso; texto: string; duracao: number };

// A loja: uma lista fora do React, para `avisar` funcionar de qualquer lugar.
const VAZIA: Aviso[] = [];
let lista: Aviso[] = VAZIA;
let proximoId = 1;
const ouvintes = new Set<() => void>();

function publicar(nova: Aviso[]) {
  lista = nova;
  for (const ouvinte of ouvintes) ouvinte();
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function fechar(id: number) {
  if (lista.some((a) => a.id === id)) publicar(lista.filter((a) => a.id !== id));
}

function abrir(tipo: TipoDoAviso, texto: string, opcoes: OpcoesDoAviso = {}) {
  const id = proximoId++;
  const duracao = opcoes.duracao ?? (tipo === "erro" || opcoes.acao ? 8000 : 5000);
  publicar([...lista, { ...opcoes, id, tipo, texto, duracao }]);
  setTimeout(() => fechar(id), duracao);
  return id;
}

/** O aviso flutuante, de qualquer lugar do app: `avisar.sucesso("Conta paga", { acao: { rotulo: "Desfazer", aoClicar } })`. */
export const avisar = {
  sucesso: (texto: string, opcoes?: OpcoesDoAviso) => abrir("sucesso", texto, opcoes),
  /** Aceita o texto ou o próprio erro da API (`onError: (e) => avisar.erro(e)`): a frase sai do `textoDoErro`. */
  erro: (texto: unknown, opcoes?: OpcoesDoAviso) => abrir("erro", textoDoErro(texto), opcoes),
  info: (texto: string, opcoes?: OpcoesDoAviso) => abrir("info", texto, opcoes),
  fechar,
};

const TIPO = {
  sucesso: { classe: "db-toast--ok", Icone: CircleCheck },
  erro: { classe: "db-toast--danger", Icone: OctagonX },
  info: { classe: "", Icone: Info },
} as const;

export type AvisosProps = ComponentProps<"div"> & {
  /** Onde a pilha fica: `"baixo"` (padrão, no canto de baixo à direita) ou `"cima"` (no canto de cima, para a tela com barra presa embaixo). */
  posicao?: "baixo" | "cima";
  /** Px a mais de distância da borda, para não cobrir uma barra fixa do app. A barra de lote do kit já afasta a pilha sozinha. */
  folga?: number;
};

/** A pilha de avisos, no rodapé. Vai uma vez na raiz do app. */
export function Avisos({ posicao = "baixo", folga, className, style, ...resto }: AvisosProps) {
  const avisos = useSyncExternalStore(assinar, () => lista, () => VAZIA);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div className={cn("db-avisos", posicao === "cima" && "db-avisos--cima", className)} style={folga != null ? ({ "--avisos-folga": `${folga}px`, ...style } as CSSProperties) : style} {...resto}>
      {avisos.map((aviso) => {
        const { classe, Icone } = TIPO[aviso.tipo];
        return (
          <div key={aviso.id} role={aviso.tipo === "erro" ? "alert" : "status"} className={cn("db-toast", classe)}>
            <Icone aria-hidden />
            <div className="db-toast__body">
              {aviso.texto}
              {aviso.detalhe && <small>{aviso.detalhe}</small>}
            </div>
            {aviso.acao && (
              <Botao
                onClick={() => {
                  aviso.acao?.aoClicar();
                  fechar(aviso.id);
                }}
              >
                {aviso.acao.rotulo}
              </Botao>
            )}
            {aviso.tipo === "erro" && (
              <Botao soIcone className="db-toast__fechar db-sm" aria-label="Fechar" onClick={() => fechar(aviso.id)}>
                <X aria-hidden />
              </Botao>
            )}
            {aviso.acao && <span className="db-toast__time" style={{ animationDuration: `${aviso.duracao}ms` }} />}
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
