// As peças de dentro do cartão do login: o campo, o aviso e o botão de enviar. São do login e só dele (classes mc-*,
// com o desenho de sempre); as telas de dentro do app usam os campos e botões do kit.

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type { ComponentProps, FormEvent, ReactNode } from "react";

import { cn } from "../lib/cn";

/** A frase de uma recusa: a mensagem do erro que o produto lançou no `aoEntrar` (ou no `aoPedir`, no `aoRedefinir`). */
export function fraseDoErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : String(erro);
}

export type CampoDoAcessoProps = ComponentProps<"input"> & {
  rotulo: ReactNode;
  erro?: string;
  ajuda?: ReactNode;
  /** Campo de senha, com o olho para mostrar e esconder o que se digitou. */
  senha?: boolean;
};

export function CampoDoAcesso({ rotulo, erro, ajuda, senha, className, id, type, ...resto }: CampoDoAcessoProps) {
  const gerado = useId();
  const idDoCampo = id ?? gerado;
  const idDaNota = `${idDoCampo}-nota`;
  const [visivel, setVisivel] = useState(false);
  const Olho = visivel ? EyeOff : Eye;
  const nota = erro || ajuda;
  const entrada = (
    <input
      id={idDoCampo}
      type={senha ? (visivel ? "text" : "password") : type}
      className={cn("mc-entrada", className)}
      aria-invalid={erro ? true : undefined}
      aria-describedby={nota ? idDaNota : undefined}
      {...resto}
    />
  );
  return (
    <div className="mc-campo">
      <label htmlFor={idDoCampo}>{rotulo}</label>
      {senha ? (
        <div className="mc-senha">
          {entrada}
          <button
            type="button"
            className="mc-olho"
            aria-label={visivel ? "Esconder o que foi digitado" : "Mostrar o que foi digitado"}
            title={visivel ? "Esconder o que foi digitado" : "Mostrar o que foi digitado"}
            aria-pressed={visivel}
            onClick={() => setVisivel((v) => !v)}
          >
            <Olho aria-hidden />
          </button>
        </div>
      ) : (
        entrada
      )}
      {ajuda && !erro && (
        <span id={idDaNota} className="mc-campo-ajuda">
          {ajuda}
        </span>
      )}
      {erro && (
        <span id={idDaNota} className="mc-campo-erro" role="alert">
          {erro}
        </span>
      )}
    </div>
  );
}

/** A recusa que fica na tela (a senha errada, o link vencido); também para o formulário de acesso próprio de um
 * produto (login por celular e código). A `acao` (o "Reenviar a confirmação") vai embaixo da frase. */
export function RecusaDoAcesso({ frase, acao }: { frase: ReactNode; acao?: ReactNode }) {
  if (!frase) return null;
  return (
    <div role="alert" className="mc-aviso mc-aviso-erro">
      <span className="min-w-0">
        {frase}
        {acao && <span className="mc-aviso-acao">{acao}</span>}
      </span>
    </div>
  );
}

export type CartaoDeAcessoProps = {
  titulo: ReactNode;
  frase?: ReactNode;
  links?: ReactNode;
  /** A linha curta acima do título (o assunto: "Pedido de conta"). */
  rotulo?: ReactNode;
  children: ReactNode;
};

/** O conteúdo do cartão: o rótulo, o título, a frase, o conteúdo e os links do pé. É a forma do esqueci e do
 * redefinir, e serve às telas de acesso próprias do produto (cadastro, confirmação, aceite) dentro da
 * `MolduraDoCartao`; o formulário próprio usa o `useEnvio` e o `lido`. */
export function CartaoDeAcesso({ titulo, frase, links, rotulo, children }: CartaoDeAcessoProps) {
  return (
    <div className="flex w-full flex-col gap-[18px]">
      <div>
        {rotulo && <div className="mc-rotulo">{rotulo}</div>}
        <h1>{titulo}</h1>
        {frase && <p className="mc-apoio">{frase}</p>}
      </div>
      {children}
      {links && <div className="mc-links">{links}</div>}
    </div>
  );
}

/** O que deu certo (o link enviado, a senha trocada). */
export function SucessoDoAcesso({ frase }: { frase: ReactNode }) {
  return (
    <div role="status" className="mc-aviso mc-aviso-ok">
      <span className="min-w-0">{frase}</span>
    </div>
  );
}

export type BotaoDeEnviarProps = { enviando: boolean; children: ReactNode };

/** O aviso de atenção (⚠): o que não é falha nem sucesso, como o link de acesso inválido ou vencido e o SSO que
 * não entrou. A `acao` vai embaixo da frase, como na recusa. */
export function AtencaoDoAcesso({ frase, acao }: { frase: ReactNode; acao?: ReactNode }) {
  if (!frase) return null;
  return (
    <div role="status" className="mc-aviso mc-aviso-atencao">
      <span className="min-w-0">
        {frase}
        {acao && <span className="mc-aviso-acao">{acao}</span>}
      </span>
    </div>
  );
}

/** O botão principal do formulário, na largura toda; enviando, o giro entra antes do texto e o clique não dispara. */
export function BotaoDeEnviar({ enviando, children }: BotaoDeEnviarProps) {
  return (
    <button type="submit" className="mc-botao" disabled={enviando} aria-busy={enviando || undefined}>
      {enviando && <span aria-hidden className="mc-botao-giro" />}
      {children}
    </button>
  );
}

/** O texto de um campo do formulário enviado (pelo `name`). */
export function lido(dados: FormData, nome: string) {
  const v = dados.get(nome);
  return typeof v === "string" ? v : "";
}

/**
 * O formulário que espera a promessa do produto: guarda o "enviando", a recusa e o "pronto" (o último envio deu
 * certo). Os valores saem do FormData do form, não do estado: o gerenciador de senhas preenche e envia antes de o
 * React ver o que entrou.
 */
export function useEnvio() {
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string | null>(null);
  const [pronto, setPronto] = useState(false);
  const enviar = (fazer: (dados: FormData) => unknown) => async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    setRecusa(null);
    setPronto(false);
    setEnviando(true);
    try {
      await fazer(dados);
      setPronto(true);
    } catch (erro) {
      setRecusa(fraseDoErro(erro));
    } finally {
      setEnviando(false);
    }
  };
  return { enviando, recusa, pronto, setRecusa, enviar };
}
