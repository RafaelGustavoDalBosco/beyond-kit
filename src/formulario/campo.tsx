import { CircleAlert, CircleCheck } from "lucide-react";
import { createContext, useContext, useId } from "react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

type ContextoDoCampo = { id: string; rotuloId: string; apoioId: string | undefined; invalido: boolean };

const Contexto = createContext<ContextoDoCampo | null>(null);

type Ligacao = { id?: string; "aria-describedby"?: string; "aria-invalid"?: ComponentProps<"input">["aria-invalid"] };

/** Liga um controle ao `Campo` em volta: o id do rótulo, a frase de apoio e o estado de erro. Dentro de um `Campo`, o id é o dele. */
export function useCampo({ id, "aria-describedby": descrito, "aria-invalid": invalido }: Ligacao = {}): Ligacao {
  const campo = useContext(Contexto);
  if (!campo) return { id, "aria-describedby": descrito, "aria-invalid": invalido };
  return {
    id: campo.id,
    "aria-describedby": [descrito, campo.apoioId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": invalido ?? (campo.invalido || undefined),
  };
}

/** Para o controle que é um grupo (segmentado, alternativas): o rótulo do `Campo` vira o nome do grupo. */
export function useGrupoDoCampo() {
  const campo = useContext(Contexto);
  return { "aria-labelledby": campo?.rotuloId, "aria-describedby": campo?.apoioId };
}

export type CampoProps = Omit<ComponentProps<"div">, "children"> & {
  rotulo: ReactNode;
  /** `true` escreve "opcional" ao lado do rótulo; um texto escreve o texto (um contador "0/280"). */
  opcional?: boolean | string;
  /** `true` escreve "obrigatório" ao lado do rótulo; um texto escreve o texto. A marca é palavra, não só um asterisco; o `required` continua no controle. */
  obrigatorio?: boolean | string;
  /** Um link ou botão pequeno à direita do rótulo ("Abrir"); convive com o `opcional`. */
  acao?: ReactNode;
  ajuda?: ReactNode;
  /** A frase da falha: pinta o campo e toma o lugar da ajuda. */
  erro?: ReactNode;
  /** A frase de que deu certo. */
  sucesso?: ReactNode;
  /** Ocupa a linha toda da `GradeDeFormulario`. */
  largo?: boolean;
  children: ReactNode;
};

/** O invólucro de um controle: rótulo em cima, frase de apoio embaixo, os dois ligados ao controle filho. */
export function Campo({ rotulo, opcional, obrigatorio, acao, ajuda, erro, sucesso, largo, className, children, ...resto }: CampoProps) {
  const id = useId();
  const temErro = erro != null && erro !== false && erro !== "";
  const temSucesso = !temErro && sucesso != null && sucesso !== false && sucesso !== "";
  const apoio = temErro ? erro : temSucesso ? sucesso : ajuda;
  const apoioId = apoio ? `${id}-apoio` : undefined;
  const rotuloId = `${id}-rotulo`;
  const temAcao = acao != null && acao !== false;
  const etiqueta = (
    <label id={rotuloId} htmlFor={id} className={temAcao ? "db-fieldlabel" : undefined}>
      {rotulo}
      {opcional ? <em>{opcional === true ? "opcional" : opcional}</em> : null}
      {obrigatorio ? <em className="db-field__obrigatorio">{obrigatorio === true ? "obrigatório" : obrigatorio}</em> : null}
    </label>
  );
  return (
    <div className={cn("db-field", temErro && "is-error", temSucesso && "is-ok", largo && "is-wide", className)} {...resto}>
      {/* A ação fica fora do rótulo: um link dentro de `<label>` roubaria o clique que leva ao controle. */}
      {temAcao ? (
        <div className="db-field__top">
          {etiqueta}
          <span className="db-field__acao">{acao}</span>
        </div>
      ) : (
        etiqueta
      )}
      <Contexto value={{ id, rotuloId, apoioId, invalido: temErro }}>{children}</Contexto>
      {apoio ? (
        <span id={apoioId} className="db-hint" role={temErro ? "alert" : undefined}>
          {temErro ? <CircleAlert aria-hidden /> : temSucesso ? <CircleCheck aria-hidden /> : null}
          {apoio}
        </span>
      ) : null}
    </div>
  );
}

/** A entrada de texto. */
export function Entrada({ className, ...resto }: ComponentProps<"input">) {
  const ligacao = useCampo(resto);
  return <input className={cn("db-input", className)} {...resto} {...ligacao} />;
}

/** O texto de várias linhas. */
export function AreaDeTexto({ className, ...resto }: ComponentProps<"textarea">) {
  const ligacao = useCampo(resto);
  return <textarea className={cn("db-textarea", className)} {...resto} {...ligacao} />;
}

/** O select nativo; os filhos são `<option>`. */
export function Selecao({ className, ...resto }: ComponentProps<"select">) {
  const ligacao = useCampo(resto);
  return <select className={cn("db-select", className)} {...resto} {...ligacao} />;
}

export type AfixoProps = ComponentProps<"div"> & {
  /** À esquerda, dentro do campo: um ícone ou "R$". */
  prefixo?: ReactNode;
  /** À direita, dentro do campo: um botão de ícone, um giro, uma tecla. */
  sufixo?: ReactNode;
  /** Valor em dinheiro: alinhado à direita e em peso forte. */
  moeda?: boolean;
};

/** Põe prefixo e sufixo dentro de uma `Entrada`, que vem como filho. */
export function Afixo({ prefixo, sufixo, moeda, className, children, ...resto }: AfixoProps) {
  return (
    <div className={cn("db-affix", moeda && "db-affix--money", prefixo == null && "db-affix--nopre", sufixo != null && "db-affix--post", className)} {...resto}>
      {prefixo != null && <span className="db-affix__pre">{prefixo}</span>}
      {children}
      {sufixo != null && <span className="db-affix__post">{sufixo}</span>}
    </div>
  );
}
