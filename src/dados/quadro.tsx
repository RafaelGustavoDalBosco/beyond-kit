import { ArrowRightLeft } from "lucide-react";
import { Children, createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ComponentProps, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";
import { ConteudoDoMenu, GatilhoDoMenu, ItemDoMenu, Menu, RotuloDoMenu } from "../sobreposicoes/menu";

type Arrasto = { cartao: string; coluna: string };

type EstadoDoQuadro = {
  arrasto: Arrasto | null;
  /** A coluna sob o cartão arrastado. */
  alvo: string | null;
  comecar: (arrasto: Arrasto) => void;
  mirar: (coluna: string | null) => void;
  soltar: (coluna: string) => void;
  terminar: () => void;
  /** As colunas, na ordem em que entraram: é a lista do "Mover para". */
  colunas: { id: string; titulo: ReactNode }[];
  registrar: (id: string, titulo: ReactNode) => () => void;
  mover: (cartao: string, coluna: string) => void;
};

const ContextoDoQuadro = createContext<EstadoDoQuadro | null>(null);
const ContextoDaColuna = createContext<string | null>(null);
const ContextoDoCartao = createContext<string | null>(null);

export type QuadroProps = ComponentProps<"div"> & {
  /** O cartão foi solto em outra coluna: o app muda o estado dele. */
  aoMover?: (idDoCartao: string, idDaColuna: string) => void;
};

/**
 * O quadro de colunas (kanban). Arrastar é com o mouse; no toque e no teclado o cartão muda de coluna pelo `MoverCartao`.
 * `Quadro` + `ColunaDoQuadro` + `CartaoDoQuadro` são o arraste simples do kit: o cartão muda de coluna, sem ordem dentro dela.
 * Quem precisa reordenar na coluna arrasta com uma biblioteca de fora e usa só o visual: `ColunaDeQuadro` e o `CartaoDoQuadro` solto.
 */
export function Quadro({ aoMover, className, style, children, ...resto }: QuadroProps) {
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  const [alvo, setAlvo] = useState<string | null>(null);
  const [colunas, setColunas] = useState<EstadoDoQuadro["colunas"]>([]);
  const registrar = useCallback((id: string, titulo: ReactNode) => {
    setColunas((atuais) => (atuais.some((c) => c.id === id) ? atuais.map((c) => (c.id === id ? { id, titulo } : c)) : [...atuais, { id, titulo }]));
    return () => setColunas((atuais) => atuais.filter((c) => c.id !== id));
  }, []);

  const estado = useMemo<EstadoDoQuadro>(
    () => ({
      arrasto,
      alvo,
      comecar: setArrasto,
      mirar: setAlvo,
      soltar: (coluna) => {
        if (arrasto) aoMover?.(arrasto.cartao, coluna);
        setArrasto(null);
        setAlvo(null);
      },
      terminar: () => {
        setArrasto(null);
        setAlvo(null);
      },
      colunas,
      registrar,
      mover: (cartao, coluna) => aoMover?.(cartao, coluna),
    }),
    [arrasto, alvo, aoMover, colunas, registrar],
  );

  return (
    <ContextoDoQuadro value={estado}>
      <div className={cn("db-board", className)} style={{ "--db-colunas": Children.count(children), ...style } as CSSProperties} {...resto}>
        {children}
      </div>
    </ContextoDoQuadro>
  );
}

export type ColunaDoQuadroProps = Omit<ComponentProps<"div">, "id" | "title"> & {
  /** O id que volta no `aoMover` do `Quadro`. */
  id: string;
  titulo: ReactNode;
  /** O sinal do estado da coluna: ○ ◔ ◑ ●. */
  sinal?: ReactNode;
  contagem?: ReactNode;
  /** O botão do fim da cabeça ("Nova"). */
  acoes?: ReactNode;
};

/** Uma coluna do quadro. Enquanto um cartão de outra coluna é arrastado, mostra onde soltar. */
export function ColunaDoQuadro({ id, titulo, sinal, contagem, acoes, className, children, onDragOver, onDragLeave, onDrop, ...resto }: ColunaDoQuadroProps) {
  const quadro = useContext(ContextoDoQuadro);
  const podeSoltar = !!quadro?.arrasto && quadro.arrasto.coluna !== id;
  const registrar = quadro?.registrar;
  // Título em JSX muda a cada desenho: só o texto entra nas dependências, senão o registro entra em laço.
  const textoDoTitulo = typeof titulo === "string" ? titulo : null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: ver acima
  useEffect(() => registrar?.(id, titulo), [registrar, id, textoDoTitulo]);

  return (
    <ContextoDaColuna value={id}>
      <div
        className={cn("db-col", className)}
        onDragOver={(e) => {
          onDragOver?.(e);
          if (!podeSoltar) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (quadro?.alvo !== id) quadro?.mirar(id);
        }}
        onDragLeave={(e) => {
          onDragLeave?.(e);
          // Sair para um filho da própria coluna não conta.
          if (quadro?.alvo === id && !e.currentTarget.contains(e.relatedTarget as Node | null)) quadro?.mirar(null);
        }}
        onDrop={(e) => {
          onDrop?.(e);
          if (!podeSoltar) return;
          e.preventDefault();
          quadro?.soltar(id);
        }}
        {...resto}
      >
        <div className="db-col__head db-sm">
          {sinal !== undefined && <span aria-hidden>{sinal}</span>}
          {titulo}
          {contagem !== undefined && <span className="db-count">{contagem}</span>}
          <span className="flex-1" />
          {acoes}
        </div>
        {podeSoltar && <div className={cn("db-dropzone", quadro?.alvo === id && "is-over")}>Solte aqui</div>}
        {children}
      </div>
    </ContextoDaColuna>
  );
}

export type ColunaDeQuadroProps = Omit<ComponentProps<"div">, "title"> & {
  titulo: ReactNode;
  /** O sinal do estado da coluna: ○ ◔ ◑ ●. */
  sinal?: ReactNode;
  contagem?: ReactNode;
  /** O botão do fim da cabeça ("Nova"). */
  acoes?: ReactNode;
  /** A coluna sob o cartão arrastado. */
  realcada?: boolean;
  /** A coluna tem altura fixa e o corpo rola sozinho. */
  rola?: boolean;
  /** O `ref` e as props do corpo: é ele o contêiner onde a biblioteca de arraste solta os cartões. */
  corpo?: ComponentProps<"div">;
};

/**
 * Só o visual de uma coluna, sem arraste nenhum: para o quadro arrastado por biblioteca de fora (a que reordena dentro
 * da coluna), que entrega o `ref` e as props dela em `corpo` e o estado em `realcada`. Vai dentro de um `db-board`.
 * Para o arraste simples do kit, use `ColunaDoQuadro` dentro do `Quadro`.
 */
export function ColunaDeQuadro({ titulo, sinal, contagem, acoes, realcada, rola, corpo, className, children, ...resto }: ColunaDeQuadroProps) {
  const { className: classeDoCorpo, ...restoDoCorpo } = corpo ?? {};
  return (
    <div className={cn("db-col", rola && "db-col--scroll", realcada && "is-over", className)} {...resto}>
      <div className="db-col__head db-sm">
        {sinal !== undefined && <span aria-hidden>{sinal}</span>}
        <span className="db-col__title">{titulo}</span>
        {contagem !== undefined && <span className="db-count">{contagem}</span>}
        <span className="flex-1" />
        {acoes}
      </div>
      <div className={cn("db-col__body", classeDoCorpo)} {...restoDoCorpo}>
        {children}
      </div>
    </div>
  );
}

export type CartaoDoQuadroProps = Omit<ComponentProps<"div">, "id"> & {
  /** O id que volta no `aoMover` do `Quadro`. Fora do `Quadro` não é preciso. */
  id?: string;
  /** Fora do `Quadro`: o cartão está no ar, levado pela biblioteca de arraste. */
  arrastando?: boolean;
  /** O cartão inteiro abre o registro (clique, Enter e espaço): vira botão para o teclado e o leitor de tela. */
  aoAbrir?: () => void;
  /** O registro deste cartão está aberto (no detalhe ao lado ou no modal): borda na cor de ação. */
  aberto?: boolean;
};

/** Um cartão do quadro. Dentro do `Quadro` é arrastável entre colunas; solto é só o visual, e quem arrasta diz `arrastando`. */
export function CartaoDoQuadro({ id, arrastando, aoAbrir, aberto, className, onDragStart, onDragEnd, onClick, onKeyDown, ...resto }: CartaoDoQuadroProps) {
  const quadro = useContext(ContextoDoQuadro);
  const coluna = useContext(ContextoDaColuna);

  // Com `aoAbrir` o cartão é um botão: o clique e, com o foco nele (não num botão de dentro), o Enter e o espaço abrem.
  // O clique num controle de dentro (o "Mover para", um link) ou num menu que abriu dele (portal) não abre o cartão.
  const abre = {
    onClick: (e: MouseEvent<HTMLDivElement>) => {
      onClick?.(e);
      const alvo = e.target as Element;
      const deDentro = e.currentTarget.contains(alvo) && alvo.closest("a, button, input, select, textarea, label") === null;
      if (aoAbrir && !e.defaultPrevented && deDentro) aoAbrir();
    },
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (aoAbrir && !e.defaultPrevented && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        aoAbrir();
      }
    },
    ...(aoAbrir ? { role: "button", tabIndex: 0 } : undefined),
    ...(aberto ? { "aria-current": true } : undefined),
  };
  const classes = (noAr: boolean | undefined) => cn("db-kcard", aoAbrir && "db-kcard--abre", aberto && "is-on", noAr && "is-drag", className);

  // Solto, sem o arraste nativo: ele brigaria com o da biblioteca de fora.
  if (!quadro || id === undefined) return <div className={classes(arrastando)} onDragStart={onDragStart} onDragEnd={onDragEnd} {...abre} {...resto} />;

  return (
    <ContextoDoCartao value={id}>
    <div
      draggable
      className={classes(arrastando || quadro.arrasto?.cartao === id)}
      onDragStart={(e) => {
        onDragStart?.(e);
        // O Firefox só arrasta com algum dado na transferência.
        e.dataTransfer.setData("text/plain", id);
        e.dataTransfer.effectAllowed = "move";
        if (coluna !== null) quadro.comecar({ cartao: id, coluna });
      }}
      onDragEnd={(e) => {
        onDragEnd?.(e);
        quadro.terminar();
      }}
      {...abre}
      {...resto}
    />
    </ContextoDoCartao>
  );
}

/** O "Mover para": o botão do cartão que abre as outras colunas. Vai no pé do cartão; funciona no toque e no teclado. */
export function MoverCartao({ rotulo = "Mover para outra coluna" }: { rotulo?: string }) {
  const quadro = useContext(ContextoDoQuadro);
  const coluna = useContext(ContextoDaColuna);
  const cartao = useContext(ContextoDoCartao);
  if (!quadro || cartao === null) return null;
  const outras = quadro.colunas.filter((c) => c.id !== coluna);
  if (outras.length === 0) return null;
  return (
    <Menu>
      <GatilhoDoMenu>
        <Botao tipo="fantasma" tamanho="p" soIcone aria-label={rotulo}>
          <ArrowRightLeft />
        </Botao>
      </GatilhoDoMenu>
      <ConteudoDoMenu alinhamento="fim">
        <RotuloDoMenu>Mover para</RotuloDoMenu>
        {outras.map((c) => (
          <ItemDoMenu key={c.id} aoEscolher={() => quadro.mover(cartao, c.id)}>
            {c.titulo}
          </ItemDoMenu>
        ))}
      </ConteudoDoMenu>
    </Menu>
  );
}

/** O pé do cartão do quadro: um lado e o outro. */
export function PeDoCartaoDoQuadro({ className, ...resto }: ComponentProps<"div">) {
  return <div className={cn("db-kcard__foot db-sm", className)} {...resto} />;
}
