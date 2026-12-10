import { Check, Info, Trash2, TriangleAlert } from "lucide-react";
import { AlertDialog } from "radix-ui";
import { useId, useState, useSyncExternalStore } from "react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";

const TOM = {
  acao: { classe: "db-confirm__ico--brand", Icone: Info },
  atencao: { classe: "db-confirm__ico--warn", Icone: TriangleAlert },
  /** Só para o que apaga: o botão sai vermelho. */
  perigo: { classe: "", Icone: Trash2 },
  ok: { classe: "db-confirm__ico--ok", Icone: Check },
} as const;

export type TomDaConfirmacao = keyof typeof TOM;

export type ConfirmacaoProps = Omit<ComponentProps<typeof AlertDialog.Content>, "title"> & {
  aberto: boolean;
  /** Esc e o botão de cancelar chamam aqui. */
  aoFechar: () => void;
  aoConfirmar: () => void;
  titulo: ReactNode;
  texto?: ReactNode;
  tom?: TomDaConfirmacao;
  /** Troca o ícone do tom. */
  icone?: ReactNode;
  /** O verbo do botão que confirma ("Excluir", "Mandar"). */
  rotulo?: string;
  rotuloDeCancelar?: string;
  /** A palavra que a pessoa precisa digitar para liberar o botão ("EXCLUIR", um CNPJ). A comparação ignora maiúsculas,
   * acentos, espaços e pontuação: "excluir" libera "EXCLUIR" e o CNPJ vale com ou sem máscara. */
  palavra?: string;
  /** Enquanto a ação corre, o botão gira e não repete, e nem o Esc nem o Cancelar fecham. */
  carregando?: boolean;
  /** O corpo, embaixo do texto e dentro do formulário (o campo do motivo): o Enter num campo dele confirma. */
  children?: ReactNode;
  /** Trava o botão de confirmar (o motivo ainda vazio). */
  bloqueado?: boolean;
  /** Só o clique de uma pessoa confirma (`isTrusted`): o Enter e o clique por script não. Para o que chama serviço pago ou
   * não se desfaz. */
  gestoHumano?: boolean;
};

type MioloProps = Pick<ConfirmacaoProps, "aoConfirmar" | "titulo" | "texto" | "icone" | "palavra" | "carregando" | "children" | "bloqueado" | "gestoHumano"> & {
  tom: TomDaConfirmacao;
  rotulo: string;
  rotuloDeCancelar: string;
};

// Maiúsculas, sem acento e só letras e dígitos: o que a pessoa digita e a palavra se comparam assim.
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toUpperCase();

// Separado para o texto digitado nascer vazio a cada abertura.
function Miolo({ aoConfirmar, titulo, texto, tom, icone, rotulo, rotuloDeCancelar, palavra, carregando, children, bloqueado, gestoHumano }: MioloProps) {
  const id = useId();
  const [digitado, setDigitado] = useState("");
  const { classe, Icone } = TOM[tom];
  const liberado = !bloqueado && (!palavra || normalizar(digitado) === normalizar(palavra));
  return (
    <>
      <form
        className="db-confirm"
        onSubmit={(e) => {
          e.preventDefault();
          if (liberado && !carregando && !gestoHumano) aoConfirmar();
        }}
      >
        <span className={cn("db-confirm__ico", classe)} aria-hidden>
          {icone ?? <Icone />}
        </span>
        <AlertDialog.Title className="db-h2">{titulo}</AlertDialog.Title>
        {/* Texto rico (parágrafos, o valor em negrito) vai numa caixa, para não pôr <p> dentro de <p>. */}
        {texto && (
          <AlertDialog.Description asChild>
            {typeof texto === "string" || typeof texto === "number" ? <p>{texto}</p> : <div className="db-confirm__texto">{texto}</div>}
          </AlertDialog.Description>
        )}
        {palavra && (
          <div className="db-field">
            <label htmlFor={id}>Digite {palavra}</label>
            <input id={id} className="db-input" placeholder={palavra} autoComplete="off" spellCheck={false} disabled={carregando} value={digitado} onChange={(e) => setDigitado(e.target.value)} />
          </div>
        )}
        {children && <div className="db-confirm__corpo">{children}</div>}
      </form>
      <div className="db-modal__foot">
        <AlertDialog.Cancel asChild>
          <Botao className="db-grow" disabled={carregando}>
            {rotuloDeCancelar}
          </Botao>
        </AlertDialog.Cancel>
        <Botao
          tipo={tom === "perigo" ? "perigo" : "primario"}
          className="db-grow"
          disabled={!liberado}
          carregando={carregando}
          onClick={(e) => {
            if (carregando || (gestoHumano && !e.nativeEvent.isTrusted)) return;
            aoConfirmar();
          }}
        >
          {rotulo}
        </Botao>
      </div>
    </>
  );
}

/** A confirmação: o modal pequeno no centro, com o ícone no tom. Clicar fora não fecha. */
export function Confirmacao({ aberto, aoFechar, aoConfirmar, titulo, texto, tom = "acao", icone, rotulo = "Confirmar", rotuloDeCancelar = "Cancelar", palavra, carregando, children, bloqueado, gestoHumano, className, onEscapeKeyDown, ...resto }: ConfirmacaoProps) {
  return (
    <AlertDialog.Root open={aberto} onOpenChange={(abrir) => !abrir && !carregando && aoFechar()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="db-veu">
          <AlertDialog.Content
            {...(texto ? {} : { "aria-describedby": undefined })}
            className={cn("db-modal db-modal--sm db-modal--confirmacao", className)}
            onEscapeKeyDown={(e) => {
              if (carregando) e.preventDefault();
              onEscapeKeyDown?.(e);
            }}
            {...resto}
          >
            <Miolo aoConfirmar={aoConfirmar} titulo={titulo} texto={texto} tom={tom} icone={icone} rotulo={rotulo} rotuloDeCancelar={rotuloDeCancelar} palavra={palavra} carregando={carregando} bloqueado={bloqueado} gestoHumano={gestoHumano}>
              {children}
            </Miolo>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

export type OpcoesDeConfirmar = {
  titulo: string;
  /** O texto embaixo do título; aceita texto rico (`<><p>…</p><p>Estornar <b>R$ 120,00</b>?</p></>`). */
  texto?: ReactNode;
  tom?: TomDaConfirmacao;
  rotulo?: string;
  /** O rótulo de quem desiste ("Voltar"); o padrão é "Cancelar". */
  rotuloDeCancelar?: string;
  palavra?: string;
  /** Só o clique de uma pessoa confirma (o `gestoHumano` da `Confirmacao`). */
  gestoHumano?: boolean;
  /** A ação que roda ao confirmar, com a confirmação aberta e o botão girando: ela só fecha (e a promessa dá `true`) quando
   * a ação termina. Se a ação falha, a confirmação continua aberta para tentar de novo ou cancelar; mostrar o erro é de
   * quem chamou. */
  acao?: () => Promise<unknown>;
};

type Pedido = OpcoesDeConfirmar & { id: number; responder: (sim: boolean) => void };

// A fila dos pedidos de `confirmar`, fora do React; a tela mostra um por vez.
const VAZIA: Pedido[] = [];
let fila: Pedido[] = VAZIA;
let proximoId = 1;
const ouvintes = new Set<() => void>();

function publicar(nova: Pedido[]) {
  fila = nova;
  for (const ouvinte of ouvintes) ouvinte();
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

/** Pergunta e espera: `if (await confirmar({ titulo: "Excluir o favorecido?", tom: "perigo", rotulo: "Excluir" })) ...`. Precisa do `<Confirmacoes />` na raiz. */
export function confirmar(opcoes: OpcoesDeConfirmar): Promise<boolean> {
  return new Promise((resolver) => {
    const id = proximoId++;
    const responder = (sim: boolean) => {
      if (!fila.some((p) => p.id === id)) return;
      publicar(fila.filter((p) => p.id !== id));
      resolver(sim);
    };
    publicar([...fila, { ...opcoes, id, responder }]);
  });
}

/** Desenha os pedidos do `confirmar`. Vai uma vez na raiz do app. */
export function Confirmacoes() {
  const pedidos = useSyncExternalStore(assinar, () => fila, () => VAZIA);
  const pedido = pedidos[0];
  if (!pedido) return null;
  return <PedidoAberto key={pedido.id} pedido={pedido} />;
}

function PedidoAberto({ pedido }: { pedido: Pedido }) {
  const [carregando, setCarregando] = useState(false);
  const { acao } = pedido;
  return (
    <Confirmacao
      aberto
      aoFechar={() => pedido.responder(false)}
      aoConfirmar={() => {
        if (!acao) return pedido.responder(true);
        setCarregando(true);
        acao().then(
          () => pedido.responder(true),
          () => setCarregando(false),
        );
      }}
      titulo={pedido.titulo}
      texto={pedido.texto}
      tom={pedido.tom}
      rotulo={pedido.rotulo}
      rotuloDeCancelar={pedido.rotuloDeCancelar}
      palavra={pedido.palavra}
      gestoHumano={pedido.gestoHumano}
      carregando={carregando}
    />
  );
}
