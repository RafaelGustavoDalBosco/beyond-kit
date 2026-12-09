import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { Afixo, Entrada } from "./campo";
import { useEscSoNoCampo } from "./no-lugar";
import { juntarRefs } from "./refs";

export type ResultadoDaBusca = {
  id: string;
  rotulo: ReactNode;
  /** A linha menor à direita (o estado, o tipo). */
  apoio?: ReactNode;
  aoEscolher: () => void;
};

export type CampoDeBuscaProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  value?: string;
  defaultValue?: string;
  /** A cada tecla. */
  aoMudar?: (texto: string) => void;
  /** A busca em si: sai depois da `espera`, e na hora com Enter ou ao limpar. */
  aoBuscar?: (texto: string) => void;
  /** Milissegundos parado antes de buscar. Sem ela, busca a cada tecla. */
  espera?: number;
  /** O `aoBuscar` sai só no Enter e ao limpar, nunca a cada tecla (a busca que pesa no servidor). Ignora a `espera`. */
  soNoEnter?: boolean;
  /**
   * A lista flutuante sob o campo: abre enquanto há texto, as setas andam, o Enter escolhe, fecha ao escolher e no Esc.
   * Passe `undefined` enquanto não há o que mostrar (texto curto demais, busca ainda sem resposta).
   */
  resultados?: ResultadoDaBusca[];
  /** A frase da lista vazia ("Nenhuma tarefa encontrada."). Sem ela, a lista vazia não abre. */
  semResultado?: ReactNode;
};

/** A busca: lupa, limpar e a espera antes de disparar. O `className` vai no invólucro; o resto, na entrada. */
export function CampoDeBusca({ value, defaultValue, aoMudar, aoBuscar, espera, soNoEnter, resultados, semResultado, className, placeholder = "Buscar", onKeyDown, onFocus, onBlur, ref, ...resto }: CampoDeBuscaProps) {
  const [interno, setInterno] = useState(defaultValue ?? "");
  const texto = value ?? interno;
  const no = useRef<HTMLInputElement>(null);
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(relogio.current), []);

  const idDaLista = useId();
  const [fechada, setFechada] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const aberta = !fechada && texto !== "" && resultados != null && (resultados.length > 0 || semResultado != null);
  const itens = (aberta && resultados) || [];
  const doAtivo = itens[ativo];
  const idDoAtivo = doAtivo ? `${idDaLista}-${ativo}` : undefined;
  useEscSoNoCampo(aberta, () => setFechada(true));
  useEffect(() => {
    if (idDoAtivo) document.getElementById(idDoAtivo)?.scrollIntoView({ block: "nearest" });
  }, [idDoAtivo]);

  function mudar(novo: string, jaBusca: boolean) {
    setInterno(novo);
    setFechada(false);
    setAtivo(-1);
    aoMudar?.(novo);
    clearTimeout(relogio.current);
    if (soNoEnter && !jaBusca) return;
    if (jaBusca || !espera) aoBuscar?.(novo);
    else relogio.current = setTimeout(() => aoBuscar?.(novo), espera);
  }

  function escolher(resultado: ResultadoDaBusca) {
    setFechada(true);
    setAtivo(-1);
    resultado.aoEscolher();
  }

  function teclar(evento: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(evento);
    if (aberta && itens.length && (evento.key === "ArrowDown" || evento.key === "ArrowUp")) {
      evento.preventDefault();
      const passo = evento.key === "ArrowDown" ? 1 : -1;
      setAtivo(doAtivo ? (ativo + passo + itens.length) % itens.length : passo > 0 ? 0 : itens.length - 1);
      return;
    }
    if (evento.key !== "Enter") return;
    if (doAtivo) {
      evento.preventDefault();
      escolher(doAtivo);
      return;
    }
    clearTimeout(relogio.current);
    aoBuscar?.(texto);
  }

  function limpar() {
    mudar("", true);
    no.current?.focus();
  }

  const daLista = resultados != null ? ({ role: "combobox", "aria-autocomplete": "list", "aria-expanded": aberta, "aria-controls": aberta ? idDaLista : undefined, "aria-activedescendant": idDoAtivo } as const) : undefined;

  return (
    <Afixo
      className={className}
      prefixo={<Search aria-hidden />}
      sufixo={
        texto ? (
          <Botao soIcone tipo="fantasma" tamanho="p" className="db-sm" aria-label="Limpar a busca" onClick={limpar}>
            <X aria-hidden />
          </Botao>
        ) : undefined
      }
    >
      <Entrada
        placeholder={placeholder}
        {...resto}
        {...daLista}
        ref={juntarRefs(no, ref)}
        type="search"
        value={texto}
        onChange={(evento) => mudar(evento.target.value, false)}
        onKeyDown={teclar}
        onFocus={(evento) => {
          onFocus?.(evento);
          setFechada(false);
        }}
        onBlur={(evento) => {
          onBlur?.(evento);
          setFechada(true);
        }}
      />
      {aberta && (
        // O mousedown não tira o foco da entrada: o clique no item chega antes de a lista fechar.
        <ul id={idDaLista} role="listbox" aria-label="Resultados" className="db-menu db-menu--busca" onMouseDown={(evento) => evento.preventDefault()}>
          {itens.map((resultado, i) => (
            <li key={resultado.id} id={`${idDaLista}-${i}`} role="option" aria-selected={i === ativo} className={i === ativo ? "db-menu__item is-on" : "db-menu__item"} onClick={() => escolher(resultado)}>
              <span>{resultado.rotulo}</span>
              {resultado.apoio != null && <small>{resultado.apoio}</small>}
            </li>
          ))}
          {!itens.length && <li role="presentation" className="db-menu--busca__vazio">{semResultado}</li>}
        </ul>
      )}
    </Afixo>
  );
}
