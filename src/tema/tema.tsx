// O tema mora em <html data-tema="claro|escuro">. A escolha fica no localStorage (é preferência, não sessão);
// sem escolha salva o app abre no claro e nunca segue o tema do sistema.

import { Moon, Sun } from "lucide-react";
import { useCallback, useSyncExternalStore } from "react";
import type { ComponentProps } from "react";

import { BotaoDaFaixa } from "../casca/faixa";

import { CHAVE_DO_TEMA } from "./script";

export type Tema = "claro" | "escuro";

const ouvintes = new Set<() => void>();

function lerTema(): Tema {
  return document.documentElement.dataset.tema === "escuro" ? "escuro" : "claro";
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
  };
}

/** Troca o tema da página e guarda a escolha. */
export function definirTema(tema: Tema) {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE_DO_TEMA, tema);
  } catch {
    // sem armazenamento (navegação privada): o tema vale só nesta página
  }
  ouvintes.forEach((avisar) => avisar());
}

export function useTema() {
  const tema = useSyncExternalStore(assinar, lerTema, (): Tema => "claro");
  const definir = useCallback((novo: Tema) => definirTema(novo), []);
  const alternar = useCallback(() => definirTema(lerTema() === "escuro" ? "claro" : "escuro"), []);
  return { tema, alternar, definir };
}

export type BotaoDeTemaProps = Omit<ComponentProps<typeof BotaoDaFaixa>, "aria-label" | "children" | "aviso">;

/** O botão da faixa que alterna o tema: a lua no claro, o sol no escuro. */
export function BotaoDeTema({ onClick, ...resto }: BotaoDeTemaProps) {
  const { tema, alternar } = useTema();
  return (
    <BotaoDaFaixa
      aria-label={tema === "escuro" ? "Mudar para o tema claro" : "Mudar para o tema escuro"}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) alternar();
      }}
      {...resto}
    >
      {tema === "escuro" ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </BotaoDaFaixa>
  );
}
