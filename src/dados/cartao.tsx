import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";

export type CartaoProps = ComponentProps<"div"> & {
  /** Respiro por dentro, para o cartão sem cabeça, corpo e pé. */
  respiro?: boolean;
  /** Levanta no hover: o cartão inteiro leva a algum lugar. */
  clicavel?: boolean;
  /** O filho único (`<article>`, `<section>`, o `Link` do roteador) leva o visual do cartão. */
  asChild?: boolean;
};

/** O bloco de superfície onde o conteúdo mora. */
export function Cartao({ respiro, clicavel, asChild, className, ...resto }: CartaoProps) {
  const Raiz = asChild ? Slot.Root : "div";
  return <Raiz className={cn("db-card", respiro && "db-card--pad", clicavel && "db-card--hover", className)} {...resto} />;
}

export type CabecaDoCartaoProps = Omit<ComponentProps<"div">, "title"> & {
  /** O ícone antes do título: uma `CaixaDeIcone`. */
  icone?: ReactNode;
  titulo?: ReactNode;
  /** A linha menor embaixo do título. */
  apoio?: ReactNode;
  /** O lado direito: link ou botão pequeno. */
  acoes?: ReactNode;
};

export function CabecaDoCartao({ icone, titulo, apoio, acoes, className, children, ...resto }: CabecaDoCartaoProps) {
  const texto = titulo !== undefined && (
    <div className="min-w-0">
      <h3 className="db-h3">{titulo}</h3>
      {apoio !== undefined && <div className="db-small db-faint">{apoio}</div>}
    </div>
  );
  return (
    <div className={cn("db-card__head", className)} {...resto}>
      {icone !== undefined ? (
        <div className="db-card__title">
          {icone}
          {texto}
        </div>
      ) : (
        texto
      )}
      {children}
      {acoes}
    </div>
  );
}

export function CorpoDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-card__body", className)} {...resto} />;
}

/** O pé: o que fica à esquerda e o que fica à direita. */
export function PeDoCartao({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-card__foot", className)} {...resto} />;
}

export type CartaoDeRegistroProps = Omit<ComponentProps<"div">, "title"> & {
  titulo: ReactNode;
  apoio?: ReactNode;
  /** Os `Selo` do registro, embaixo do apoio. */
  selos?: ReactNode;
  /** O lado direito da cabeça: um `Interruptor`, um botão pequeno. */
  acoes?: ReactNode;
  corpo?: ReactNode;
  /** O pé: o que fica à esquerda e o que fica à direita. */
  pe?: ReactNode;
  /** O registro desligado ou pausado: a cabeça fica esmaecida. */
  apagado?: boolean;
  /** O cartão inteiro abre o registro, por um botão no título. Com ela o `asChild` não vale. */
  aoAbrir?: () => void;
  /** O filho único (o `Link` do roteador, um `<a>`) vira o cartão; o conteúdo entra nele. */
  asChild?: boolean;
};

/** O cartão de um registro, para a grade de registros: título, apoio, selos, corpo e pé. */
export function CartaoDeRegistro({ titulo, apoio, selos, acoes, corpo, pe, apagado, aoAbrir, asChild, className, children, ...resto }: CartaoDeRegistroProps) {
  const Raiz = asChild && !aoAbrir ? Slot.Root : "div";
  return (
    <Raiz className={cn("db-card db-regcard", (aoAbrir || asChild) && "db-card--hover", aoAbrir && "db-regcard--abre", apagado && "db-regcard--off", className)} {...resto}>
      <div className="db-card__head">
        <div className="min-w-0">
          <h3 className="db-h3">
            {aoAbrir ? (
              // O botão é só o título e cobre o cartão pelo ::after: os controles de dentro ficam por cima dele.
              <button type="button" className="db-regcard__abre" onClick={aoAbrir}>
                {titulo}
              </button>
            ) : (
              titulo
            )}
          </h3>
          {apoio !== undefined && <div className="db-small db-faint">{apoio}</div>}
          {selos !== undefined && <div className="db-regcard__selos">{selos}</div>}
        </div>
        {acoes}
      </div>
      {corpo !== undefined && <div className="db-card__body">{corpo}</div>}
      {pe !== undefined && <div className="db-card__foot">{pe}</div>}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Raiz>
  );
}

const TOM_DA_CAIXA = {
  neutro: "",
  acao: "db-iconbox--brand",
  ouro: "db-iconbox--accent",
  ok: "db-iconbox--ok",
  atencao: "db-iconbox--warn",
  erro: "db-iconbox--danger",
} as const;

export type TomDaCaixaDeIcone = keyof typeof TOM_DA_CAIXA;

export type CaixaDeIconeProps = ComponentProps<"span"> & {
  tom?: TomDaCaixaDeIcone;
  /** `g` para a cabeça de uma ficha. */
  tamanho?: "m" | "g";
};

/** O ícone dentro de um quadrado de cantos redondos. Decorativo: a palavra vem ao lado. */
export function CaixaDeIcone({ tom = "neutro", tamanho = "m", className, ...resto }: CaixaDeIconeProps) {
  return <span aria-hidden className={cn("db-iconbox", TOM_DA_CAIXA[tom], tamanho === "g" && "db-iconbox--lg", className)} {...resto} />;
}
