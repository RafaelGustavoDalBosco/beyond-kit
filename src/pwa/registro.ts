import { useSyncExternalStore } from "react";

// O registro do service worker que o `pwaDoKit` gera e o estado do convite para instalar.

type EventoDeInstalar = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let evento: EventoDeInstalar | null = null;
let instalado = false;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((fn) => fn());

// O `?.` é do jsdom dos testes dos apps, que não tem `matchMedia`.
const aberto = () =>
  window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** iPhone e iPad não têm o evento de instalar: o convite mostra o "Adicionar à Tela de Início". */
const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Uma vez na raiz do app, antes do `createRoot`. */
export function registrarPwa() {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    evento = e as EventoDeInstalar;
    avisar();
  });
  window.addEventListener("appinstalled", () => {
    evento = null;
    instalado = true;
    avisar();
  });

  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registro) => {
        // O app instalado fica dias aberto: procura o SW novo a cada volta.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") registro.update().catch(() => {});
        });
      })
      .catch(() => {});
  });
}

export type ModoDeInstalar = "botao" | "ios" | null;

const modo = (): ModoDeInstalar => {
  if (instalado || aberto()) return null;
  if (evento) return "botao";
  return ehIos() ? "ios" : null;
};

const assinar = (fn: () => void) => {
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
  };
};

const instalar = async () => {
  if (!evento) return;
  const atual = evento;
  evento = null;
  await atual.prompt();
  if ((await atual.userChoice).outcome === "accepted") instalado = true;
  avisar();
};

/** `botao`: o Chrome/Android tem o diálogo de instalar; `ios`: o passo a passo; `null`: já instalado ou sem como. */
export function useInstalacao() {
  return { modo: useSyncExternalStore(assinar, modo, () => null), instalar };
}
