// A moldura do cartão único, o login de todo produto: o degradê do --acao com os arcos, o cartão com a marca e o
// conteúdo e, embaixo dele, o brasão com o fio dourado, a assinatura e a versão. O que muda de um produto para outro
// chega por props (marca, título, frase, versão, links) e pela família --acao (a cor). O desenho mora em
// estilo/acesso.css (classes mc-*). O login é por cookie httpOnly: aqui só se chama o `aoEntrar` do produto, e nada
// de token é guardado.

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, FormEvent, KeyboardEvent, ReactNode } from "react";

import { DeslizeDeEntrar } from "../acoes/deslizes";
import { Brasao } from "../marca/marca";

import { CampoDoAcesso, SucessoDoAcesso, fraseDoErro } from "./pecas";

export type MolduraDoCartaoProps = {
  marca: ReactNode;
  versao?: ReactNode;
  /** A arte do produto colada à esquerda do cartão, a partir de 1024px: com ela, o fundo é o claro (sem degradê nem
   * arcos), a arte e o cartão formam um bloco só no meio da tela e a `marca` some do cartão, porque a arte já traz o
   * nome. Abaixo de 1024px a arte some e a marca volta ao cartão. `proporcao` é a da imagem (largura ÷ altura): a
   * arte tem essa proporção na altura do bloco; se o cartão passar dela, a arte encosta embaixo e o `fundo` (a cor
   * da própria arte) completa o alto. */
  arte?: { src: string; alt: string; proporcao: number; fundo?: string };
  /** O painel desenhado no lugar da `arte`: o mesmo lugar, a mesma largura pela `proporcao` e as mesmas regras de
   * quando aparece; o `conteudo` traz o próprio fundo. É o login da própria Dal Bosco Systems (o hub, com o brasão no
   * painel): o painel leva o brasão e o nome, e embaixo do cartão fica só a `versao`. Com `assinatura`, o pé
   * embaixo do cartão continua o de sempre (o brasão, o fio, a assinatura e a versão), para o produto que usa painel
   * sem trazer o brasão nele. */
  painel?: { conteudo: ReactNode; proporcao: number; assinatura?: boolean };
  children: ReactNode;
};

/**
 * A tela sem login com um cartão só: a `marca` no alto do cartão, o conteúdo (o `EntrarNoCartao`, o `EsqueciASenha`
 * ou o `RedefinirASenha`) e, embaixo do cartão, o brasão da Dal Bosco Systems com o fio dourado, a assinatura e a
 * `versao` do app.
 */
export function MolduraDoCartao({ marca, versao, arte, painel, children }: MolduraDoCartaoProps) {
  const proporcao = painel?.proporcao ?? arte?.proporcao;
  return (
    <div
      className={proporcao ? "mc mc-com-arte" : "mc"}
      style={
        proporcao
          ? ({ "--mc-arte-proporcao": proporcao, "--mc-arte-fundo": arte?.fundo ?? "var(--acao)" } as CSSProperties)
          : undefined
      }
    >
      <div className="mc-coluna">
        <div className="mc-bloco">
          {painel && !painel.assinatura ? (
            <div className="mc-arte mc-painel">{painel.conteudo}</div>
          ) : (
            arte && (
              <div className="mc-arte">
                <img src={arte.src} alt={arte.alt} />
              </div>
            )
          )}
          <main className="mc-cartao">
            <div className="mc-marca">{marca}</div>
            {children}
          </main>
        </div>
        {painel ? (
          versao && (
            <footer className="mc-assinatura">
              <small>{versao}</small>
            </footer>
          )
        ) : (
          <footer className="mc-assinatura">
            <Brasao className="h-[76px]" />
            <span aria-hidden className="mc-fio" />
            <small>
              Um produto da <b>Dal Bosco Systems</b>
              {versao && <> · {versao}</>}
            </small>
          </footer>
        )}
      </div>
    </div>
  );
}

/** O link de texto do cartão (botão quando não tem `href`). */
export function LinkDoCartao({ href, aoClicar, children }: { href?: string; aoClicar?: () => void; children: ReactNode }) {
  if (href)
    return (
      <a className="mc-link" href={href}>
        {children}
      </a>
    );
  return (
    <button type="button" className="mc-link" onClick={aoClicar}>
      {children}
    </button>
  );
}

/** Quanto tempo a confirmação fica na tela. */
const CONFIRMACAO_MS = 900;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Fase = "pronto" | "enviando" | "confirmado" | "recusado";
type ErrosDoCampo = { login?: string; senha?: string };

export type EntrarNoCartaoProps = {
  aoEntrar: (dados: { login: string; senha: string }) => unknown;
  aoConfirmar: () => void;
  titulo: ReactNode;
  frase?: ReactNode;
  linkEsqueci?: ReactNode;
  links?: ReactNode;
  /** Os valores com que os campos abrem (o usuário e a senha vindos do redefinir). */
  loginInicial?: string;
  senhaInicial?: string;
  /** A ação embaixo do deslize na recusa, conforme o erro que o `aoEntrar` lançou (o "Reenviar a confirmação" quando o
   * e-mail não foi confirmado); devolve nada para a recusa sem ação. */
  acaoDaRecusa?: (erro: unknown) => ReactNode;
  /** O aviso verde acima dos campos ("Senha redefinida"), até a primeira tentativa de entrar. */
  sucesso?: ReactNode;
  /** O `<svg>` do ícone do produto, com as partes marcadas (`IconeDoApp`): no Entrando ele anima no deslize. Sem ele,
   * o Entrando é a pílula cheia com o giro. */
  icone?: ReactNode;
};

/**
 * Entrar no cartão: o título centrado com a `frase` de apoio embaixo, e-mail e senha, o `linkEsqueci` embaixo da
 * senha à direita, o `DeslizeDeEntrar` na largura toda e os `links` centrados embaixo dele. Arrastar até 92% do
 * curso, tocar no controle e o Enter enviam o mesmo formulário, com a mesma validação e a mesma trava de envio
 * duplicado. `aoEntrar` só resolve com a sessão pronta: "Acesso confirmado" e o ✓ aparecem só depois disso, e
 * `aoConfirmar` (o redirecionamento) vem 0,9 s depois. A recusa de `aoEntrar` (as frases de 401, 429 e falha de rede
 * são do produto) aparece só no trilho vermelho, que sacode e volta ao início (a ação da recusa, se houver, fica embaixo do deslize); o cursor vai
 * para a senha, selecionada. Com o Caps Lock ligado, o campo da senha avisa.
 * Os valores saem do FormData: o gerenciador de senhas preenche e envia antes de o React ver.
 */
export function EntrarNoCartao({
  aoEntrar,
  aoConfirmar,
  titulo,
  frase,
  linkEsqueci,
  links,
  loginInicial,
  senhaInicial,
  acaoDaRecusa,
  sucesso,
  icone,
}: EntrarNoCartaoProps) {
  const [fase, setFase] = useState<Fase>("pronto");
  const [recusa, setRecusa] = useState<{ frase: string; acao: ReactNode } | null>(null);
  const [tentou, setTentou] = useState(false);
  const [erros, setErros] = useState<ErrosDoCampo>({});
  const [capsLock, setCapsLock] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const ocupado = useRef(false);
  const espera = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (ocupado.current) return;
    setTentou(true);
    const dados = new FormData(e.currentTarget);
    const login = String(dados.get("login") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");
    const achados: ErrosDoCampo = {};
    if (!login) achados.login = "Informe o e-mail.";
    else if (!EMAIL.test(login)) achados.login = "Este e-mail não parece válido.";
    if (!senha) achados.senha = "Informe a senha.";
    setErros(achados);
    const primeiro = achados.login ? "login" : achados.senha ? "senha" : null;
    if (primeiro) {
      setFase("pronto");
      (e.currentTarget.elements.namedItem(primeiro) as HTMLInputElement).focus();
      return;
    }
    ocupado.current = true;
    setRecusa(null);
    setFase("enviando");
    try {
      await aoEntrar({ login, senha });
    } catch (erro) {
      ocupado.current = false;
      setRecusa({ frase: fraseDoErro(erro), acao: acaoDaRecusa?.(erro) });
      setFase("recusado");
      // a nova tentativa fica a uma digitação: o cursor vai para a senha, já selecionada
      const campoDaSenha = form.current?.elements.namedItem("senha") as HTMLInputElement | null;
      campoDaSenha?.focus();
      campoDaSenha?.select();
      return;
    }
    setFase("confirmado");
    espera.current = window.setTimeout(aoConfirmar, CONFIRMACAO_MS);
  };

  const verCapsLock = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState("CapsLock"));

  return (
    <>
      <h1 className="mc-titulo">{titulo}</h1>
      {frase && <p className="mc-frase">{frase}</p>}
      <form
        ref={form}
        method="post"
        noValidate
        onSubmit={enviar}
        onInput={() => (erros.login || erros.senha) && setErros({})}
        className="flex flex-col gap-4"
      >
        {sucesso && !tentou && <SucessoDoAcesso frase={sucesso} />}
        <CampoDoAcesso
          rotulo="E-mail"
          erro={erros.login}
          name="login"
          type="email"
          autoComplete="username"
          defaultValue={loginInicial}
          required
          autoFocus
        />
        <div>
          <CampoDoAcesso
            senha
            rotulo="Senha"
            erro={erros.senha}
            ajuda={capsLock ? "Caps Lock ligado." : undefined}
            name="senha"
            autoComplete="current-password"
            defaultValue={senhaInicial}
            required
            onKeyDown={verCapsLock}
            onKeyUp={verCapsLock}
            onBlur={() => setCapsLock(false)}
          />
          {linkEsqueci && <div className="mc-esqueci">{linkEsqueci}</div>}
        </div>
        <DeslizeDeEntrar fase={fase} recusa={recusa?.frase} icone={icone} />
        {recusa?.acao && <p className="mc-cliente">{recusa.acao}</p>}
      </form>
      {links && <p className="mc-cliente">{links}</p>}
    </>
  );
}
