import { CircleCheck, Info, Lightbulb, OctagonX, TriangleAlert, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { Botao } from "../acoes/botao";
import { cn } from "../lib/cn";

const TOM = {
  neutro: { classe: "", Icone: Lightbulb },
  info: { classe: "db-alert--info", Icone: Info },
  ok: { classe: "db-alert--ok", Icone: CircleCheck },
  atencao: { classe: "db-alert--warn", Icone: TriangleAlert },
  erro: { classe: "db-alert--danger", Icone: OctagonX },
} as const;

export type TomDoAlerta = keyof typeof TOM;

export type AlertaProps = Omit<ComponentProps<"div">, "title"> & {
  tom?: TomDoAlerta;
  titulo?: ReactNode;
  /** Troca o ícone do tom. */
  icone?: ReactNode;
  /** O botão à direita ("Tentar de novo"). */
  acao?: ReactNode;
  /** Com ele, aparece o X. */
  aoFechar?: () => void;
  /** O banner de um resultado importante: área maior e o ícone grande numa caixa. */
  destaque?: boolean;
  /** O valor do resultado, em mono, embaixo do título ("v1.4.2"). */
  valor?: ReactNode;
};

/** O alerta dentro da tela: fica até a situação mudar. O texto vai nos filhos. */
export function Alerta({ tom = "neutro", titulo, icone, acao, aoFechar, destaque, valor, className, children, ...resto }: AlertaProps) {
  const { classe, Icone } = TOM[tom];
  const sinal = icone ?? <Icone aria-hidden />;
  return (
    <div role={tom === "erro" ? "alert" : "status"} className={cn("db-alert", classe, destaque && "db-alert--destaque", className)} {...resto}>
      {destaque ? <span className="db-alert__caixa">{sinal}</span> : sinal}
      <div className="db-alert__body">
        {titulo && <b>{titulo}</b>}
        {valor != null && <div className="db-alert__valor">{valor}</div>}
        {children}
      </div>
      {acao}
      {aoFechar && (
        <Botao tipo="fantasma" tamanho="p" soIcone className="db-sm" aria-label="Fechar" onClick={aoFechar}>
          <X aria-hidden />
        </Botao>
      )}
    </div>
  );
}
