import { Slot } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "../lib/cn";
import { IconeDoApp, useIconeDoApp } from "../retorno/icone-do-app";
import { Dica } from "../sobreposicoes/dica";

const TIPO = {
  /** A ação principal: uma por tela ou modal. Sobre a faixa, sai em ouro sozinha. */
  primario: "db-btn--primary",
  /** O padrão: contorno. */
  contorno: "",
  /** A ação frequente que não é a principal. */
  suave: "db-btn--soft",
  /** Dentro de linhas e barras: sem contorno. */
  fantasma: "db-btn--ghost",
  /** Só para o que apaga. */
  perigo: "db-btn--danger",
  /** O que abre a confirmação de algo que apaga ou encerra: fundo suave na cor do erro. O que apaga de fato é o `perigo`. */
  perigoSuave: "db-btn--danger-soft",
  /** Com cara de link, sem caixa: a ação dentro de uma frase ou de uma célula. Segue a fonte do texto em volta. */
  link: "db-btn--link",
} as const;

/** `pp` (28px, texto 12,5px) é para dentro de caixa flutuante; `p` 32px, `m` 40px, `g` 48px. */
const TAMANHO = { pp: "db-btn--xs", p: "db-btn--sm", m: "", g: "db-btn--lg" } as const;

export type TipoDoBotao = keyof typeof TIPO;
export type TamanhoDoBotao = keyof typeof TAMANHO;

export type BotaoProps = ComponentProps<"button"> & {
  tipo?: TipoDoBotao;
  tamanho?: TamanhoDoBotao;
  /** Só o ícone: quadrado, e o `aria-label` é obrigatório. */
  soIcone?: boolean;
  /** Ocupa a largura toda. */
  largo?: boolean;
  /** Enquanto a ação corre: o giro no lugar do ícone, o texto fica, o clique não dispara. */
  carregando?: boolean;
  /** O texto no lugar do `children` enquanto `carregando` ("Salvando", "Emitindo"); sem ele, o texto fica. */
  textoCarregando?: ReactNode;
  /** O filho único (o `Link` do roteador, um `<a>`) leva o visual do botão. */
  asChild?: boolean;
  /** Com o botão desligado (`disabled`), a dica que diz por quê; aparece no foco e ao passar o mouse. */
  porque?: ReactNode;
  children?: ReactNode;
};

/** O botão do kit. Verbo primeiro no texto ("Salvar alterações"). */
export function Botao({ tipo = "contorno", tamanho = "m", soIcone, largo, carregando, textoCarregando, asChild, porque, className, type = "button", disabled, children, ...resto }: BotaoProps) {
  const iconeDoApp = useIconeDoApp();
  const classe = cn("db-btn", TIPO[tipo], TAMANHO[tamanho], soIcone && "db-btn--icon", largo && "db-btn--block", carregando && "is-loading", className);
  if (asChild) return <Slot.Root className={classe} {...resto}>{children}</Slot.Root>;
  const botao = (
    <button type={type} className={classe} disabled={disabled || carregando} aria-busy={carregando || undefined} {...resto}>
      {carregando && (iconeDoApp ? <IconeDoApp tamanho={16}>{iconeDoApp}</IconeDoApp> : <span className="db-spinner" aria-hidden />)}
      {carregando && textoCarregando != null ? textoCarregando : children}
    </button>
  );
  if (!disabled || porque == null) return botao;
  // O botão desligado não recebe o ponteiro nem o foco: a dica vai no invólucro.
  return (
    <Dica texto={porque}>
      <span className={cn("db-btn-porque", largo && "db-btn-porque--block")} tabIndex={0}>
        {botao}
      </span>
    </Dica>
  );
}

/** A tecla de um atalho (`Ctrl K`, `Esc`). */
export function Tecla({ className, ...resto }: ComponentProps<"kbd">) {
  return <kbd className={cn("db-kbd", className)} {...resto} />;
}
