import { useMemo, useState } from "react";
import type { ChangeEvent, ComponentProps } from "react";

import { cn } from "../lib/cn";
import { Afixo, Entrada } from "./campo";

export type CampoMoedaProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  /** Em reais (2600.6) ou, com `centavos`, em centavos (260060). `null` é o campo vazio. */
  value?: number | null;
  defaultValue?: number | null;
  aoMudar?: (valor: number | null) => void;
  /** O valor entra e sai em centavos inteiros. */
  centavos?: boolean;
  /** O prefixo: "R$" sem ela; "US$", "€". */
  moeda?: string;
  /** As casas depois da vírgula: 2 sem ela; a cotação usa 4. Com `centavos`, o inteiro é a menor unidade. */
  casas?: number;
};

/** Dinheiro (em reais, sem `moeda`): os dígitos entram pela direita, como no caixa. O `className` vai no invólucro; o resto, na entrada. */
export function CampoMoeda({ value, defaultValue, aoMudar, centavos, moeda = "R$", casas = 2, className, ...resto }: CampoMoedaProps) {
  const fator = 10 ** casas;
  const formato = useMemo(() => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }), [casas]);
  const emCentavos = (valor: number | null | undefined) => (valor == null ? null : Math.round(centavos ? valor : valor * fator));
  const [interno, setInterno] = useState(() => emCentavos(defaultValue));
  const atual = value !== undefined ? emCentavos(value) : interno;

  function mudar(evento: ChangeEvent<HTMLInputElement>) {
    const digitos = evento.target.value.replace(/\D/g, "").slice(0, 15);
    let novo = digitos ? Number(digitos) : null;
    // Apagar sobre o zero ("0,00") esvazia o campo, senão o zero nunca sai.
    const apagando = (evento.nativeEvent as InputEvent).inputType?.startsWith("delete");
    if (novo === 0 && apagando) novo = null;
    setInterno(novo);
    aoMudar?.(novo == null ? null : centavos ? novo : novo / fator);
  }

  return (
    <Afixo prefixo={moeda} moeda className={cn(moeda.length > 2 && "db-affix--pre-largo", className)}>
      <Entrada inputMode="numeric" {...resto} value={atual == null ? "" : formato.format(atual / fator)} onChange={mudar} />
    </Afixo>
  );
}
