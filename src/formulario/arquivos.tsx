import { Clock, FileCheck, FileText, FileUp, FileX, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import type { ComponentProps, DragEvent, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";
import { useGrupoDoCampo } from "./campo";

/** A mesma regra do `accept` do input, para o que chega arrastado: extensão (".xml"), tipo ("image/*") ou tipo exato. */
function aceito(arquivo: File, aceita: string | undefined) {
  if (!aceita) return true;
  const nome = arquivo.name.toLowerCase();
  return aceita.split(",").some((bruta) => {
    const regra = bruta.trim().toLowerCase();
    if (regra.startsWith(".")) return nome.endsWith(regra);
    if (regra.endsWith("/*")) return arquivo.type.startsWith(regra.slice(0, -1));
    return arquivo.type === regra;
  });
}

export type SoltarArquivosProps = Omit<ComponentProps<"div">, "children"> & {
  /** Recebe os arquivos soltos ou escolhidos, já filtrados pelo `aceita`. */
  aoEscolher: (arquivos: File[]) => void;
  /** Como o `accept` do input: ".xml,.zip,image/*". */
  aceita?: string;
  varios?: boolean;
  titulo?: ReactNode;
  /** A linha menor: formatos e tamanho máximo. */
  ajuda?: ReactNode;
  desativado?: boolean;
  /** O nome do arquivo já escolhido: vai no lugar do título, com o ícone de arquivo, e o botão vira "Trocar". */
  escolhido?: ReactNode;
};

/** A área de soltar arquivos, com o botão de escolher para quem não arrasta. Dentro de um `Campo`, o rótulo dele vira o nome da área. */
export function SoltarArquivos({ aoEscolher, aceita, varios, titulo, ajuda, desativado, escolhido, className, ...resto }: SoltarArquivosProps) {
  const [sobre, setSobre] = useState(false);
  // Os nomes do que veio fora do `aceita`, para o aviso embaixo do botão.
  const [recusados, setRecusados] = useState<string[]>([]);
  const entrada = useRef<HTMLInputElement>(null);
  // Entrar num filho dispara sair do pai: só o contador sabe quando o arraste saiu de vez.
  const nivel = useRef(0);
  // Dentro de um `Campo`: a área vira um grupo com o rótulo e a frase de apoio dele; fora, nada muda.
  const doCampo = useGrupoDoCampo();
  const ligacao = doCampo["aria-labelledby"] ? { role: "group", ...doCampo } : {};

  function entregar(lista: File[]) {
    const validos = lista.filter((arquivo) => aceito(arquivo, aceita));
    setRecusados(lista.filter((arquivo) => !validos.includes(arquivo)).map((arquivo) => arquivo.name));
    const escolhidos = varios ? validos : validos.slice(0, 1);
    if (escolhidos.length) aoEscolher(escolhidos);
  }

  function entrar(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault();
    if (desativado) return;
    nivel.current++;
    setSobre(true);
  }

  function sair() {
    nivel.current = Math.max(0, nivel.current - 1);
    if (nivel.current === 0) setSobre(false);
  }

  function soltar(evento: DragEvent<HTMLDivElement>) {
    evento.preventDefault();
    nivel.current = 0;
    setSobre(false);
    if (!desativado) entregar(Array.from(evento.dataTransfer.files));
  }

  return (
    <div className={cn("db-drop", sobre && "is-over", className)} {...ligacao} {...resto} onDragEnter={entrar} onDragOver={(evento) => evento.preventDefault()} onDragLeave={sair} onDrop={soltar}>
      <span className="db-iconbox db-iconbox--brand">
        {escolhido != null && !sobre ? <FileText aria-hidden /> : <Upload aria-hidden />}
      </span>
      <b className={cn(sobre ? undefined : "text-tinta", escolhido != null && "break-all")}>
        {sobre ? "Pode soltar" : (escolhido ?? titulo ?? (varios ? "Solte os arquivos aqui" : "Solte o arquivo aqui"))}
      </b>
      {ajuda != null && <span className="db-small">{ajuda}</span>}
      <Botao tamanho="p" className="mt-2" disabled={desativado} onClick={() => entrada.current?.click()}>
        {escolhido != null ? (varios ? "Trocar arquivos" : "Trocar arquivo") : varios ? "Escolher arquivos" : "Escolher arquivo"}
      </Botao>
      {recusados.length > 0 && (
        <span className="db-small text-erro" role="alert">
          {recusados.length === 1 ? `${recusados[0]} não é de um formato aceito` : `${recusados.length} arquivos não são de um formato aceito`}
          {aceita ? ` (${aceita}).` : "."}
        </span>
      )}
      <input
        ref={entrada}
        type="file"
        hidden
        accept={aceita}
        multiple={varios}
        disabled={desativado}
        onChange={(evento) => {
          entregar(Array.from(evento.target.files ?? []));
          // Esvazia para o mesmo arquivo poder ser escolhido de novo.
          evento.target.value = "";
        }}
      />
    </div>
  );
}

const UNIDADES = ["B", "KB", "MB", "GB"] as const;

/** 4404019 vira "4,2 MB". */
export function formatarTamanho(bytes: number) {
  let valor = bytes;
  let i = 0;
  while (valor >= 1024 && i < UNIDADES.length - 1) {
    valor /= 1024;
    i++;
  }
  return `${valor.toLocaleString("pt-BR", { maximumFractionDigits: i === 0 ? 0 : 1 })} ${UNIDADES[i] ?? ""}`;
}

const ESTADO = {
  lido: { Icone: FileCheck, caixa: "db-iconbox--ok" },
  enviando: { Icone: FileUp, caixa: "" },
  fila: { Icone: Clock, caixa: "" },
  erro: { Icone: FileX, caixa: "db-iconbox--danger" },
} as const;

export type EstadoDoArquivo = keyof typeof ESTADO;

export type ArquivoEnviadoProps = ComponentProps<"div"> & {
  nome: string;
  /** Em bytes. */
  tamanho?: number;
  estado: EstadoDoArquivo;
  /** De 0 a 100, enquanto envia. Sem ele, a barra corre sem medida. */
  progresso?: number;
  /** O que acompanha o tamanho: "18.204 linhas lidas", "Lote 3 de 5". */
  detalhe?: ReactNode;
  /** A frase da falha, no estado `erro`. */
  erro?: ReactNode;
  /** Mostra o botão de remover (ou de cancelar, enquanto envia). */
  aoRemover?: () => void;
};

/** A linha de um arquivo enviado: nome, tamanho, estado e remover. Os filhos entram como ação extra ("Ver linhas"). */
export function ArquivoEnviado({ nome, tamanho, estado, progresso, detalhe, erro, aoRemover, className, children, ...resto }: ArquivoEnviadoProps) {
  const { Icone, caixa } = ESTADO[estado];
  const temLinha = tamanho != null || detalhe != null;
  return (
    <div className={cn("db-file", estado === "erro" && "border-erro", className)} {...resto}>
      <span className={cn("db-iconbox", caixa)}>
        <Icone aria-hidden />
      </span>
      <div className="db-file__main">
        <b className="block truncate">{nome}</b>
        {estado === "enviando" && (
          <div className={cn("db-progress my-1.5", progresso == null && "db-progress--indet")} role="progressbar" aria-label={`Envio de ${nome}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progresso}>
            <i style={progresso == null ? undefined : { width: `${progresso}%` }} />
          </div>
        )}
        {estado === "erro" && erro != null ? (
          <div className="db-small text-erro">{erro}</div>
        ) : temLinha ? (
          <div className="db-small db-faint">
            {tamanho != null && formatarTamanho(tamanho)}
            {tamanho != null && detalhe != null && " · "}
            {detalhe}
          </div>
        ) : null}
      </div>
      {estado === "enviando" && progresso != null && <span className="db-small db-muted">{Math.round(progresso)}%</span>}
      {estado === "lido" && <span className="db-badge db-badge--ok"><i aria-hidden>●</i>Lido</span>}
      {estado === "fila" && <span className="db-badge db-badge--info"><i aria-hidden>◔</i>Na fila</span>}
      {estado === "erro" && <span className="db-badge db-badge--danger"><i aria-hidden>✕</i>Erro</span>}
      {children}
      {aoRemover && (
        <Botao soIcone tipo="fantasma" tamanho="p" className="db-sm" aria-label={estado === "enviando" ? `Cancelar o envio de ${nome}` : `Remover ${nome}`} onClick={aoRemover}>
          <X aria-hidden />
        </Botao>
      )}
    </div>
  );
}
