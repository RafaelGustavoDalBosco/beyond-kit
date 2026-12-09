import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";
import { IconeDoApp, useIconeDoApp } from "./icone-do-app";

const TAMANHO_DO_GIRADOR = { p: "db-spinner--sm", m: "", g: "db-spinner--lg" } as const;

export type GiradorProps = ComponentProps<"span"> & {
  tamanho?: keyof typeof TAMANHO_DO_GIRADOR;
  /** O que o leitor de tela anuncia. */
  rotulo?: string;
};

/** O giro: dentro de botão, campo e bloco. Leva a cor do texto em volta. */
export function Girador({ tamanho = "m", rotulo = "Carregando", className, ...resto }: GiradorProps) {
  return <span role="status" aria-label={rotulo} className={cn("db-spinner", TAMANHO_DO_GIRADOR[tamanho], className)} {...resto} />;
}

export type PontosProps = ComponentProps<"span"> & { rotulo?: string };

/** Os três pontos: algo está sendo escrito ou calculado. */
export function Pontos({ rotulo = "Carregando", className, ...resto }: PontosProps) {
  return (
    <span role="status" aria-label={rotulo} className={cn("db-dots", className)} {...resto}>
      <i />
      <i />
      <i />
    </span>
  );
}

export type EsqueletoProps = ComponentProps<"span"> & {
  /** `linha` de texto, `circulo` (avatar, selo) ou `bloco` (ícone, imagem, número grande). */
  forma?: "linha" | "circulo" | "bloco";
  /** Número é px; texto vai como está (`"45%"`). */
  largura?: number | string;
  altura?: number | string;
};

/** O esqueleto: a tela desenhada antes do dado chegar. */
export function Esqueleto({ forma = "linha", largura, altura, className, style, ...resto }: EsqueletoProps) {
  const medidas: CSSProperties = { width: largura, height: altura ?? (forma === "circulo" ? largura : undefined) };
  return <span aria-hidden className={cn("db-skel", forma === "circulo" && "db-skel--circle", className)} style={{ ...medidas, ...style }} {...resto} />;
}

const LARGURAS_DO_ESQUELETO = ["70%", "55%", "60%"] as const;

function linhasDeEsqueleto(linhas: number) {
  return Array.from({ length: linhas }, (_, i) => <Esqueleto key={i} largura={LARGURAS_DO_ESQUELETO[i % LARGURAS_DO_ESQUELETO.length]} />);
}

export type EsqueletoDeListaProps = Omit<ComponentProps<"div">, "children"> & {
  /** Quantas linhas (3 sem ela). */
  linhas?: number;
  /** O que está sendo esperado ("Consultando o GitHub"): aparece em cima das linhas e é o texto lido. */
  texto?: string;
};

/** As linhas de esqueleto da primeira carga de uma lista. O respiro vem de quem envolve (ou do `className`). */
export function EsqueletoDeLista({ linhas = 3, texto, className, ...resto }: EsqueletoDeListaProps) {
  return (
    <div role="status" aria-label={texto ?? "Carregando"} className={cn("db-stack", className)} {...resto}>
      {texto && <span className="db-small db-faint" aria-hidden>{texto}</span>}
      {linhasDeEsqueleto(linhas)}
    </div>
  );
}

export type EsqueletoDeBlocoProps = EsqueletoDeListaProps;

/** O esqueleto de um bloco: o título e as linhas dele. */
export function EsqueletoDeBloco({ linhas = 3, className, ...resto }: EsqueletoDeBlocoProps) {
  return (
    <div role="status" aria-label="Carregando" className={cn("db-stack", className)} {...resto}>
      <Esqueleto largura="40%" altura={20} />
      {linhasDeEsqueleto(linhas)}
    </div>
  );
}

export type CargaDoBrasaoProps = ComponentProps<"div"> & {
  /** A imagem do brasão (o app importa o arquivo da marca dele). */
  src: string;
  /** O texto embaixo ("Abrindo o hub"). */
  rotulo?: ReactNode;
  /** Cobre a tela inteira: só na primeira carga do app. */
  telaCheia?: boolean;
};

/** O brasão respirando enquanto o app abre. */
export function CargaDoBrasao({ src, rotulo = "Abrindo", telaCheia = true, className, ...resto }: CargaDoBrasaoProps) {
  const icone = useIconeDoApp();
  return (
    <div role="status" className={cn("db-carga", telaCheia && "db-carga--tela", className)} {...resto}>
      <div className="db-crest-load">
        {icone ? <IconeDoApp tamanho={54}>{icone}</IconeDoApp> : <img src={src} alt="" />}
      </div>
      <b>{rotulo}</b>
    </div>
  );
}

export type BarraDeRotaProps = ComponentProps<"div"> & {
  /** Verdadeiro enquanto a rota nova carrega. */
  ativa: boolean;
};

/** A barra fina no topo da tela ao trocar de rota. */
export function BarraDeRota({ ativa, className, ...resto }: BarraDeRotaProps) {
  if (!ativa) return null;
  return (
    <div role="progressbar" aria-label="Carregando a tela" className={cn("db-loadbar db-loadbar--topo", className)} {...resto}>
      <i />
    </div>
  );
}

/** A pílula de quem recarrega em segundo plano, com o dado antigo ainda na tela. */
export function Recarregando({ className, children = "Recarregando", ...resto }: ComponentProps<"span">) {
  const icone = useIconeDoApp();
  return (
    <span role="status" className={cn("db-refresh", className)} {...resto}>
      {icone ? <IconeDoApp tamanho={14}>{icone}</IconeDoApp> : <span className="db-spinner" aria-hidden />}
      {children}
    </span>
  );
}
