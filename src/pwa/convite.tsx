import { Share, Smartphone, SquarePlus } from "lucide-react";
import { useState } from "react";

import { Botao } from "../acoes/botao";
import { useInstalacao } from "./registro";

const CHAVE = "dalbosco-pwa-agora-nao";
const DIAS = 30;

const dispensadoHaPouco = () => {
  try {
    const em = Number(localStorage.getItem(CHAVE));
    return em > 0 && Date.now() - em < DIAS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

export type ConviteDeInstalarProps = {
  /** O nome curto do app ("Hub"). */
  nome: string;
};

/** O convite para instalar, preso no canto da tela. Some no app instalado e por 30 dias depois do "Agora não". */
export function ConviteDeInstalar({ nome }: ConviteDeInstalarProps) {
  const { modo, instalar } = useInstalacao();
  const [escondido, setEscondido] = useState(dispensadoHaPouco);
  if (!modo || escondido) return null;

  const dispensar = () => {
    try {
      localStorage.setItem(CHAVE, String(Date.now()));
    } catch {
      // sem armazenamento: esconde só nesta visita
    }
    setEscondido(true);
  };

  return (
    <aside className="db-convite" aria-label={`Instalar o ${nome}`}>
      <div className="db-convite__topo">
        <span className="db-convite__icone">
          <Smartphone aria-hidden />
        </span>
        <div>
          <b>Instale o {nome}</b>
          <p>Abre direto da tela inicial, em tela cheia, como um app.</p>
        </div>
      </div>
      {modo === "ios" ? (
        <>
          <ol className="db-convite__passos">
            <li>
              Toque em <Share aria-label="Compartilhar" /> <b>Compartilhar</b>, na barra do navegador
            </li>
            <li>
              Escolha <SquarePlus aria-hidden /> <b>Adicionar à Tela de Início</b>
            </li>
          </ol>
          <Botao largo onClick={dispensar}>
            Entendi
          </Botao>
        </>
      ) : (
        <div className="db-convite__acoes">
          <Botao tipo="fantasma" onClick={dispensar}>
            Agora não
          </Botao>
          <Botao tipo="primario" onClick={() => instalar()}>
            Instalar
          </Botao>
        </div>
      )}
    </aside>
  );
}
