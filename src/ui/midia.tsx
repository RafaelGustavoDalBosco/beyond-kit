"use client";

// As peças de mídia de um cadastro: o botão de enviar arquivo, a caixa da imagem (o logo, a capa), a escolha da cor
// e o link pronto para copiar ou abrir. O arquivo, a imagem, a cor e o link são dados do consumidor (a cor pode vir
// em hex dele); o kit só desenha e devolve a escolha.

import { ExternalLink, ImagePlus, Trash2, Upload, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";
import { Botao, type TamanhoDoBotao, type TipoDoBotao } from "./botao";
import { Campo } from "./campo";
import { BotaoDeCopiar } from "./copiar";

/**
 * O botão de enviar arquivo: o rótulo com a cara do `Botao` e o input de arquivo dentro dele, escondido só da vista
 * (o Tab chega nele e o anel de foco sai no botão). `aoEscolher` recebe o arquivo escolhido; o input se esvazia depois,
 * para o mesmo arquivo poder ser escolhido de novo. Desabilitado (ou `carregando`), o rótulo e o input desligam de
 * fato: nem o clique nem o teclado abrem o escolher.
 */
export function BotaoDeArquivo({
  accept,
  aoEscolher,
  disabled,
  carregando,
  textoCarregando,
  icone: Icone = Upload,
  tipo = "neutro",
  tamanho,
  title,
  "aria-label": rotulo,
  className,
  children = "Enviar arquivo",
}: {
  /** O `accept` do input (ex.: "image/png,image/jpeg,image/webp"). */
  accept?: string;
  aoEscolher: (arquivo: File) => void;
  disabled?: boolean;
  /** Enquanto o envio corre: o girador no lugar do ícone e o botão desligado. */
  carregando?: boolean;
  /** Com `carregando`, o texto no lugar dos filhos (ex.: "Enviando…"). */
  textoCarregando?: ReactNode;
  icone?: LucideIcon;
  tipo?: TipoDoBotao;
  tamanho?: TamanhoDoBotao;
  title?: string;
  "aria-label"?: string;
  className?: string;
  children?: ReactNode;
}) {
  const desligado = Boolean(disabled || carregando);
  return (
    <Botao asChild tipo={tipo} tamanho={tamanho}>
      <label
        title={title}
        aria-disabled={desligado || undefined}
        aria-busy={carregando || undefined}
        className={cn(
          "cursor-pointer has-focus-visible:shadow-[0_0_0_4px_var(--acao-foco)]",
          desligado && "is-desligado",
          carregando && "cursor-wait",
          className,
        )}
      >
        {carregando ? (
          <span aria-hidden className="size-4 shrink-0 animate-spin rounded-full border-2 border-current/35 border-t-current" />
        ) : (
          <Icone aria-hidden />
        )}
        {carregando && textoCarregando !== undefined ? textoCarregando : children}
        <input
          type="file"
          className="sr-only"
          accept={accept}
          disabled={desligado}
          aria-label={rotulo}
          onChange={(e) => {
            const arquivo = e.target.files?.[0];
            e.target.value = "";
            if (arquivo) aoEscolher(arquivo);
          }}
        />
      </label>
    </Botao>
  );
}

// O quadrado é o logo (a imagem inteira, contida); o 16:9 é a capa (a imagem cobre a caixa).
const FORMATO_DA_IMAGEM = {
  quadrado: "size-28 [&_img]:object-contain",
  "16:9": "aspect-video w-full max-w-64 [&_img]:object-cover",
} as const;

export type FormatoDaImagem = keyof typeof FORMATO_DA_IMAGEM;

/**
 * A caixa da imagem de um cadastro, com os botões embaixo: com `src`, a prévia, o trocar e (com `aoRemover`) o
 * remover; sem ela, a caixa tracejada com o convite e o enviar. `formato` "quadrado" é o logo e "16:9", a capa.
 * `accept`, `aoEscolher`, `disabled` e `carregando` seguem para o `BotaoDeArquivo`.
 */
export function CaixaDeImagem({
  src,
  alt = "",
  formato = "quadrado",
  convite = "Sem imagem",
  accept = "image/*",
  aoEscolher,
  aoRemover,
  rotuloEnviar = "Enviar imagem",
  rotuloTrocar = "Trocar",
  rotuloRemover = "Remover",
  disabled,
  carregando,
  textoCarregando = "Enviando…",
  className,
}: {
  /** O endereço da imagem; vazio, a caixa mostra o convite. */
  src?: string | null;
  alt?: string;
  formato?: FormatoDaImagem;
  /** O texto da caixa vazia (ex.: "sem logo"). */
  convite?: ReactNode;
  accept?: string;
  aoEscolher: (arquivo: File) => void;
  /** Sem ele, não há o remover. */
  aoRemover?: () => void;
  rotuloEnviar?: ReactNode;
  rotuloTrocar?: ReactNode;
  rotuloRemover?: ReactNode;
  disabled?: boolean;
  carregando?: boolean;
  textoCarregando?: ReactNode;
  className?: string;
}) {
  const desligado = Boolean(disabled || carregando);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-g text-apoio text-texto-apoio [&_img]:size-full",
          src ? "bg-sub" : "flex-col gap-1.5 border-[1.5px] border-dashed border-borda-forte bg-ficha px-3 text-center",
          FORMATO_DA_IMAGEM[formato],
        )}
      >
        {src ? (
          <img src={src} alt={alt} />
        ) : (
          <>
            <ImagePlus aria-hidden className="size-6 shrink-0" strokeWidth={1.6} />
            <span>{convite}</span>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <BotaoDeArquivo
          tamanho="sm"
          accept={accept}
          aoEscolher={aoEscolher}
          disabled={disabled}
          carregando={carregando}
          textoCarregando={textoCarregando}
        >
          {src ? rotuloTrocar : rotuloEnviar}
        </BotaoDeArquivo>
        {src && aoRemover && (
          <Botao tamanho="sm" tipo="perigo" disabled={desligado} onClick={aoRemover}>
            <Trash2 aria-hidden />
            {rotuloRemover}
          </Botao>
        )}
      </div>
    </div>
  );
}

/** A cor igual, sem olhar a caixa das letras (o campo de cor devolve em minúsculas). */
const mesmaCor = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/**
 * A escolha da cor: as `cores` predefinidas em bolinhas (a marcada leva o contorno azul e o `aria-pressed`) e o
 * campo de cor livre ao lado. As cores são do consumidor (o valor CSS dele, ex.: o hex da marca); o kit só pinta a
 * bolinha com elas. `valor` vazio é "nenhuma"; o campo livre mostra então a primeira da lista. Dentro de um
 * `Rotulado`, o rótulo aponta para o campo livre.
 */
export function SeletorDeCor({
  valor,
  aoMudar,
  cores,
  livre = true,
  nomeDaCor = (cor) => `Usar a cor ${cor}`,
  id,
  disabled,
  "aria-label": rotulo = "Cores",
  className,
}: {
  valor: string;
  aoMudar: (cor: string) => void;
  cores: readonly string[];
  /** O campo de cor livre ao lado das bolinhas. */
  livre?: boolean;
  /** O nome acessível de cada bolinha. */
  nomeDaCor?: (cor: string) => string;
  /** O id do campo livre (fora de um `Rotulado`). */
  id?: string;
  disabled?: boolean;
  /** O nome do grupo das bolinhas. */
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {livre && (
        <Campo
          id={id}
          type="color"
          aria-label="Escolher outra cor"
          className="w-14 shrink-0 cursor-pointer p-1 disabled:cursor-not-allowed"
          value={valor || cores[0] || ""}
          disabled={disabled}
          onChange={(e) => aoMudar(e.target.value)}
        />
      )}
      <div role="group" aria-label={rotulo} className="flex flex-wrap items-center gap-1.5">
        {cores.map((cor) => {
          const marcada = Boolean(valor) && mesmaCor(valor, cor);
          const nome = nomeDaCor(cor);
          return (
            <button
              key={cor}
              type="button"
              className={cn(
                "size-7 shrink-0 cursor-pointer rounded-full border-2 border-ficha shadow-p outline-offset-2 transition-[outline-color] duration-(--dur-1) focus-visible:ring-4 focus-visible:ring-acao-foco focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40",
                marcada && "outline-2 outline-acao focus-visible:outline-2",
              )}
              style={{ background: cor }}
              title={nome}
              aria-label={nome}
              aria-pressed={marcada}
              disabled={disabled}
              onClick={() => aoMudar(cor)}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * O link pronto para passar adiante: o campo só leitura com o endereço (o foco seleciona tudo), o copiar e o abrir
 * (nova aba, sem dar acesso à janela de cá). `abrir={false}` tira o abrir (o link que ainda não abre). Dentro de um
 * `Rotulado`, o rótulo aponta para o campo.
 */
export function CampoDeLink({
  valor,
  abrir = true,
  rotuloCopiar = "Copiar",
  rotuloAbrir = "Abrir",
  avisoAoCopiar,
  desligado,
  id,
  className,
}: {
  valor: string;
  abrir?: boolean;
  /** O link existe mas não funciona (o compartilhamento desligado): esmaecido, ainda dá para copiar, sem o Abrir. */
  desligado?: boolean;
  rotuloCopiar?: ReactNode;
  rotuloAbrir?: ReactNode;
  /** O toast de sucesso ao copiar (ex.: "Link copiado"). */
  avisoAoCopiar?: string;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", desligado && "opacity-60", className)} data-desligado={desligado || undefined}>
      <div className="min-w-0 flex-1 basis-56">
        <Campo
          id={id}
          readOnly
          value={valor}
          className={cn("numero", desligado && "line-through decoration-texto-apoio")}
          onFocus={(e) => e.currentTarget.select()}
        />
      </div>
      <BotaoDeCopiar valor={valor} rotulo={rotuloCopiar} avisoAoCopiar={avisoAoCopiar} />
      {abrir && !desligado && (
        <Botao asChild tipo="neutro">
          <a href={valor} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden />
            {rotuloAbrir}
          </a>
        </Botao>
      )}
    </div>
  );
}
