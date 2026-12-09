// O ícone do app trabalhando, no lugar do giro onde o sistema trabalha pelo usuário (KIT-62): o produto entrega o SVG
// do ícone dele com as partes marcadas e o kit anima as partes. `data-parte="barra"` acende em sequência, na ordem do
// documento (as três barras do Data); `data-parte="visto"` se desenha pelo traço (o visto do Fiscal; o contorno e o
// miolo do visto levam a marca os dois). O desenho mora em estilo/icone-e-deslizes.css (classe db-icone-app).

import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { ComponentProps, Context, CSSProperties, ReactNode } from "react";

import { cn } from "../lib/cn";

// O contexto mora numa chave global: no servidor de dev do Vite este módulo pode carregar duas vezes (pelo index, com a
// versão na URL, e pelo import relativo das peças, sem ela), e dois contextos não se enxergam.
const CHAVE = Symbol.for("dalbosco.kit.icone-do-app");
const global = globalThis as unknown as Record<symbol, Context<ReactNode> | undefined>;
const ContextoDoIconeDoApp: Context<ReactNode> = (global[CHAVE] ??= createContext<ReactNode>(null));

/** O ícone do produto para o app inteiro: posto uma vez na raiz, o `Botao` em `carregando`, o `Recarregando`, a
 * `CargaDoBrasao` e o Enviando dos deslizes trocam o giro por ele, vivo. `icone` é o `<svg>` com as partes marcadas. */
export function ProvedorDoIconeDoApp({ icone, children }: { icone: ReactNode; children: ReactNode }) {
  return <ContextoDoIconeDoApp value={icone}>{children}</ContextoDoIconeDoApp>;
}

/** O ícone do produto que a raiz do app pôs no `ProvedorDoIconeDoApp` (sem provedor, nada: fica o giro). */
export function useIconeDoApp(): ReactNode {
  return useContext(ContextoDoIconeDoApp);
}

export type IconeDoAppProps = Omit<ComponentProps<"span">, "children"> & {
  /** O `<svg>` do ícone do produto, com as partes marcadas (`data-parte="barra"` ou `data-parte="visto"`). */
  children: ReactNode;
  /** `vivo` anima em laço (respira, e as partes acendem ou se desenham); `progresso` acende conforme o `progresso`;
   * `parado` fica inteiro. */
  modo?: "vivo" | "progresso" | "parado";
  /** De 0 a 1, no modo `progresso`. */
  progresso?: number;
  /** O lado em px. Sem ele, 24px, ou o tamanho do lugar onde o kit o põe (o Enviando dos deslizes). */
  tamanho?: number;
  /** O que o leitor de tela anuncia ("Gerando o PDF"); sem ele o ícone é só enfeite. */
  rotulo?: string;
};

/** O ícone do app vivo, acendendo pelo progresso ou parado. Com o movimento reduzido no sistema, fica parado. */
export function IconeDoApp({ children, modo = "vivo", progresso = 0, tamanho, rotulo, className, style, ...resto }: IconeDoAppProps) {
  const raiz = useRef<HTMLSpanElement>(null);

  // numera as barras (a ordem da sequência e do progresso) e põe o comprimento do visto em 1, para o traço se
  // desenhar com o mesmo dasharray qualquer que seja o caminho
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const barras = el.querySelectorAll<SVGElement>('[data-parte="barra"]');
    barras.forEach((barra, i) => {
      barra.style.setProperty("--parte", String(i));
      barra.style.setProperty("--partes", String(barras.length));
    });
    el.querySelectorAll<SVGElement>('[data-parte="visto"]').forEach((visto) => visto.setAttribute("pathLength", "1"));
  }, [children]);

  const valor = Math.min(1, Math.max(0, progresso));
  const papel = rotulo
    ? modo === "progresso"
      ? { role: "progressbar", "aria-label": rotulo, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(valor * 100) }
      : { role: modo === "vivo" ? "status" : "img", "aria-label": rotulo }
    : { "aria-hidden": true };
  return (
    <span
      ref={raiz}
      className={cn("db-icone-app", className)}
      data-modo={modo}
      style={{ ...(tamanho ? { width: tamanho, height: tamanho } : null), "--progresso": valor, ...style } as CSSProperties}
      {...papel}
      {...resto}
    >
      {children}
    </span>
  );
}
