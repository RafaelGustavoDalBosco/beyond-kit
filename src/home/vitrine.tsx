"use client";

// A vitrine animada da home (KIT-39): fora do home.tsx porque tem estado, e o home.tsx fica sem "use client" para a
// página de servidor passar componentes (o `icone` dos Recursos) aos blocos dele.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "../lib/cn";
import { Aba, Abas, ConteudoDaAba, TrilhoDeAbas } from "../ui/abas";
import { TelaDoProduto } from "./home";

/** Uma cena da `VitrineAnimada`: o rótulo da aba, o conteúdo (o JSX da tela, com dados ilustrativos) e a legenda. */
export type CenaDaVitrine = { valor: string; aba: ReactNode; legenda?: ReactNode; conteudo: ReactNode };

const reduzMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * O produto funcionando dentro da `TelaDoProduto`: uma aba sublinhada por cena, a barra fina do tempo e a cena, que
 * troca sozinha a cada `intervalo` (ms). O mouse em cima pausa; escolher uma aba para de vez (quem escolheu quer ler);
 * com "reduzir movimento" no sistema nada troca sozinho. Embaixo, a legenda da cena (o nome da aba em negrito) e a
 * `nota` ("Dados ilustrativos"). `altura` (px) é a da área da cena, igual em todas para a tela não pular.
 */
export function VitrineAnimada({
  cenas,
  rotulo,
  intervalo = 7000,
  altura = 372,
  nota,
}: {
  cenas: CenaDaVitrine[];
  /** Para o leitor de tela: o que as abas trocam ("Módulos da plataforma"). */
  rotulo: string;
  intervalo?: number;
  altura?: number;
  nota?: ReactNode;
}) {
  const [ativa, setAtiva] = useState(0);
  // a volta da barra: a chave que a reinicia a cada troca, até com uma cena só
  const [volta, setVolta] = useState(0);
  const [automatica, setAutomatica] = useState(true);
  const [pausada, setPausada] = useState(false);

  // no servidor não há matchMedia: a vitrine nasce automática e para aqui, antes da primeira troca
  useEffect(() => {
    if (reduzMovimento()) setAutomatica(false);
  }, []);

  // a barra enche por animação de CSS e o fim dela troca a cena; com movimento reduzido ela acaba na hora, por isso
  // a conferência também aqui
  const proxima = () => {
    if (reduzMovimento()) return setAutomatica(false);
    setAtiva((i) => (i + 1) % cenas.length);
    setVolta((v) => v + 1);
  };

  const escolher = (valor: string) => {
    const i = cenas.findIndex((c) => c.valor === valor);
    if (i >= 0) setAtiva(i);
    setAutomatica(false);
  };

  const cena = cenas[ativa] ?? cenas[0];
  if (!cena) return null;

  return (
    <div
      className={cn("pub-vitrine", pausada && "is-pausada")}
      onMouseEnter={() => setPausada(true)}
      onMouseLeave={() => setPausada(false)}
    >
      <TelaDoProduto>
        <Abas value={cena.valor} onValueChange={escolher} className="pub-vitrine-corpo">
          <TrilhoDeAbas aria-label={rotulo}>
            {cenas.map((c) => (
              <Aba key={c.valor} value={c.valor}>
                {c.aba}
              </Aba>
            ))}
          </TrilhoDeAbas>
          <div aria-hidden className="pub-vitrine-tempo">
            {automatica && (
              <i key={volta} style={{ "--intervalo": `${intervalo}ms` } as CSSProperties} onAnimationEnd={proxima} />
            )}
          </div>
          {cenas.map((c) => (
            <ConteudoDaAba
              key={c.valor}
              value={c.valor}
              className="pub-vitrine-cena animate-subir"
              style={{ "--altura": `${altura}px` } as CSSProperties}
            >
              {c.conteudo}
            </ConteudoDaAba>
          ))}
          {(cena.legenda || nota) && (
            <div className="pub-vitrine-legenda">
              {/* só anuncia depois que a pessoa escolheu: trocando sozinha, falaria a cada cena */}
              <p aria-live={automatica ? "off" : "polite"}>
                {cena.legenda && (
                  <>
                    <b>{cena.aba}.</b> {cena.legenda}
                  </>
                )}
              </p>
              {nota}
            </div>
          )}
        </Abas>
      </TelaDoProduto>
    </div>
  );
}
