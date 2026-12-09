import { Search } from "lucide-react";
import { Dialog } from "radix-ui";
import { Fragment, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent as TeclaDoReact, ReactNode } from "react";

import { cn } from "../lib/cn";

export type ItemDaPaleta = {
  id: string;
  rotulo: string;
  /** A linha menor ("Negócio · PIX via Asaas"). */
  apoio?: string;
  icone?: ReactNode;
  /** A tecla do atalho, só mostrada. */
  atalho?: string;
  aoEscolher: () => void;
};

export type GrupoDaPaleta = {
  rotulo: string;
  itens: ItemDaPaleta[];
  /** O grupo já vem filtrado pelo app (o resultado do `aoBuscar`): a paleta mostra todos os itens dele. */
  jaFiltrado?: boolean;
};

export type PaletaProps = Omit<ComponentProps<typeof Dialog.Content>, "title"> & {
  aberta: boolean;
  aoFechar: () => void;
  grupos: GrupoDaPaleta[];
  /** A cada tecla, para o app trazer resultados (tarefas, clientes) e devolver em `grupos`. */
  aoBuscar?: (texto: string) => void;
  /** O texto apagado do campo. */
  dica?: string;
  /** O app ainda espera a resposta do `aoBuscar`: o giro no campo e "Buscando…" no lugar do "Nada com". */
  buscando?: boolean;
};

/** Sem acento e sem caixa: "acao" acha "Ação". */
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

type MioloProps = Pick<PaletaProps, "aoFechar" | "grupos" | "aoBuscar" | "buscando"> & { dica: string };

// Separado para o texto e a posição nascerem zerados a cada abertura.
function Miolo({ aoFechar, grupos, aoBuscar, dica, buscando }: MioloProps) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const [ativo, setAtivo] = useState(0);
  const lista = useRef<HTMLDivElement>(null);

  const visiveis = useMemo(() => {
    const busca = normalizar(texto.trim());
    return grupos
      .map((grupo) => ({
        rotulo: grupo.rotulo,
        itens: grupo.jaFiltrado || !busca ? grupo.itens : grupo.itens.filter((item) => normalizar(`${item.rotulo} ${item.apoio ?? ""}`).includes(busca)),
      }))
      .filter((grupo) => grupo.itens.length > 0);
  }, [grupos, texto]);
  const itens = useMemo(() => visiveis.flatMap((grupo) => grupo.itens), [visiveis]);
  // Onde cada grupo começa na lista corrida: o Tab pula para o próximo, o Shift Tab volta.
  const inicios = useMemo(() => {
    let soma = 0;
    return visiveis.map((grupo) => {
      const inicio = soma;
      soma += grupo.itens.length;
      return inicio;
    });
  }, [visiveis]);
  const posicao = Math.min(ativo, Math.max(itens.length - 1, 0));
  const idDoItem = (i: number) => `${id}-item-${i}`;

  useEffect(() => {
    lista.current?.querySelector(".is-on")?.scrollIntoView({ block: "nearest" });
  }, [posicao]);

  function escolher(item: ItemDaPaleta) {
    aoFechar();
    item.aoEscolher();
  }

  function aoTeclar(e: TeclaDoReact<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!itens.length) return;
      const passo = e.key === "ArrowDown" ? 1 : -1;
      setAtivo((posicao + passo + itens.length) % itens.length);
    } else if (e.key === "Tab" && inicios.length > 1) {
      e.preventDefault();
      let grupo = 0;
      inicios.forEach((inicio, i) => {
        if (inicio <= posicao) grupo = i;
      });
      const passo = e.shiftKey ? -1 : 1;
      setAtivo(inicios[(grupo + passo + inicios.length) % inicios.length] ?? 0);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = itens[posicao];
      if (item) escolher(item);
    }
  }

  let indice = -1;
  return (
    <>
      <div className="db-palette__in">
        <Search aria-hidden />
        <input
          role="combobox"
          aria-label="Buscar"
          aria-expanded
          aria-controls={`${id}-lista`}
          aria-activedescendant={itens.length ? idDoItem(posicao) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          placeholder={dica}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAtivo(0);
            aoBuscar?.(e.target.value);
          }}
          onKeyDown={aoTeclar}
        />
        {buscando && <span className="db-spinner db-spinner--sm" aria-hidden />}
        <kbd className="db-kbd">Esc</kbd>
      </div>
      <div ref={lista} id={`${id}-lista`} role="listbox" aria-label="Resultados" className="db-palette__list">
        {visiveis.map((grupo) => (
          <Fragment key={grupo.rotulo}>
            <span className="db-label db-menu__label" role="presentation">
              {grupo.rotulo}
            </span>
            {grupo.itens.map((item) => {
              indice += 1;
              const i = indice;
              return (
                <div key={item.id} id={idDoItem(i)} role="option" aria-selected={i === posicao} className={cn("db-line", i === posicao && "is-on")} onMouseMove={() => setAtivo(i)} onClick={() => escolher(item)}>
                  {item.icone && (
                    <span className={cn("db-iconbox", i === posicao && "db-iconbox--brand")} aria-hidden>
                      {item.icone}
                    </span>
                  )}
                  <span className="db-line__main">
                    <span className="db-line__title block">{item.rotulo}</span>
                    {item.apoio && <span className="db-line__sub block">{item.apoio}</span>}
                  </span>
                  {item.atalho ? <kbd className="db-kbd">{item.atalho}</kbd> : i === posicao && <kbd className="db-kbd">Enter</kbd>}
                </div>
              );
            })}
          </Fragment>
        ))}
        {itens.length === 0 && <p className="db-palette__vazio">{buscando ? "Buscando…" : texto.trim() ? `Nada com “${texto.trim()}”` : "Digite para buscar"}</p>}
      </div>
      <div className="db-palette__foot">
        <span>
          <kbd className="db-kbd">↑</kbd>
          <kbd className="db-kbd">↓</kbd>andar
        </span>
        <span>
          <kbd className="db-kbd">Enter</kbd>abrir
        </span>
        {inicios.length > 1 && (
          <span>
            <kbd className="db-kbd">Tab</kbd>grupo
          </span>
        )}
        <span className="db-palette__total" role="status">
          {buscando ? "Buscando…" : itens.length === 1 ? "1 resultado" : `${itens.length} resultados`}
        </span>
      </div>
    </>
  );
}

/** A busca global do Ctrl K: telas, ações e o que o app trouxer, em grupos. */
export function Paleta({ aberta, aoFechar, grupos, aoBuscar, buscando, dica = "Buscar telas, tarefas e ações", className, ...resto }: PaletaProps) {
  return (
    <Dialog.Root open={aberta} onOpenChange={(abrir) => !abrir && aoFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay className="db-veu db-veu--topo">
          <Dialog.Content aria-describedby={undefined} className={cn("db-palette", className)} {...resto}>
            <Dialog.Title className="sr-only">Buscar</Dialog.Title>
            <Miolo aoFechar={aoFechar} grupos={grupos} aoBuscar={aoBuscar} buscando={buscando} dica={dica} />
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Liga o Ctrl K e o Cmd K à paleta: `useAtalhoDaPaleta(() => setAberta(true))`. */
export function useAtalhoDaPaleta(abrir: () => void) {
  const atual = useRef(abrir);
  atual.current = abrir;
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        atual.current();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);
}
