// O esqueci e o redefinir a senha, que vão dentro da `MolduraDoCartao`: o kit desenha, o produto passa a chamada à
// API e os links (o `LinkDoCartao`, ou o Link do roteador dele com a classe `mc-link`). O token do link e o e-mail são
// do backend de cada projeto.

import { useState } from "react";
import type { ReactNode } from "react";

import { BotaoDeEnviar, CampoDoAcesso, CartaoDeAcesso, RecusaDoAcesso, SucessoDoAcesso, lido, useEnvio } from "./pecas";

/** As frases do problema da senha nova; o produto troca as duas. */
type FrasesDaSenha = { fraseDoMinimo?: (minimo: number) => string; fraseDasSenhasDiferentes?: string };

/** Confere a senha nova: o mínimo e a repetição. Devolve a frase do problema, ou null. */
function problemaDaSenha(senha: string, repetida: string, minimo: number, frases: FrasesDaSenha) {
  if (senha.length < minimo) return frases.fraseDoMinimo?.(minimo) ?? `A senha precisa de pelo menos ${minimo} caracteres.`;
  if (senha !== repetida) return frases.fraseDasSenhasDiferentes ?? "As senhas não conferem.";
  return null;
}

export type EsqueciASenhaProps = {
  aoPedir: (login: string) => unknown;
  rotuloDoLogin?: string;
  tipoDoLogin?: "email" | "text";
  titulo?: ReactNode;
  frase?: ReactNode;
  links?: ReactNode;
  frasePronto?: ReactNode;
};

/**
 * Esqueci a senha: pede o link por e-mail. A resposta é a mesma exista ou não a conta (não revela quem está
 * cadastrado). Com `tipoDoLogin="text"` o campo se chama `login` (com e-mail, `email`). Depois de pedir, a
 * `frasePronto` fica no aviso verde acima do campo e o formulário continua à vista (dá para pedir de novo).
 */
export function EsqueciASenha({
  aoPedir,
  rotuloDoLogin = "E-mail",
  tipoDoLogin = "email",
  titulo = "Esqueci a senha",
  frase = "Digite o e-mail da sua conta e enviamos um link para criar uma senha nova.",
  links,
  frasePronto = "Se o e-mail estiver cadastrado, o link para criar uma senha nova chega em instantes.",
}: EsqueciASenhaProps) {
  const { enviando, recusa, pronto, enviar } = useEnvio();
  const nome = tipoDoLogin === "email" ? "email" : "login";
  return (
    <CartaoDeAcesso titulo={titulo} frase={frase} links={links}>
      <form method="post" onSubmit={enviar((d) => aoPedir(lido(d, nome)))} className="flex flex-col gap-4">
        <RecusaDoAcesso frase={recusa} />
        {pronto && <SucessoDoAcesso frase={frasePronto} />}
        <CampoDoAcesso
          rotulo={rotuloDoLogin}
          name={nome}
          type={tipoDoLogin}
          autoComplete={tipoDoLogin === "email" ? "email" : "username"}
          required
          autoFocus
        />
        <BotaoDeEnviar enviando={enviando}>Enviar o link</BotaoDeEnviar>
      </form>
    </CartaoDeAcesso>
  );
}

export type RedefinirASenhaProps = {
  aoRedefinir: (senha: string) => unknown;
  minimo?: number;
  /** A regra da senha, embaixo do primeiro campo. */
  ajuda?: ReactNode;
  titulo?: ReactNode;
  /** O texto abaixo do título. */
  frase?: ReactNode;
  rotuloDoBotao?: ReactNode;
  frasePronto?: ReactNode;
  links?: ReactNode;
  /** O que aparece depois de trocar (o link para entrar). */
  acaoPronto?: ReactNode;
  /** O link vencido ou já usado (o produto confere o token antes): no lugar do formulário fica a recusa com a
   * `frase` e, embaixo, a `acao` (pedir um link novo). */
  linkInvalido?: { frase: ReactNode; acao?: ReactNode };
  /** O usuário da conta, num campo só leitura acima das senhas (`name="usuario"`, `autoComplete="username"`): o
   * gerenciador de senhas guarda a senha nova no usuário certo. Não vai para o `aoRedefinir`. */
  usuario?: string;
  rotuloDoUsuario?: ReactNode;
} & FrasesDaSenha;

/**
 * Redefinir a senha: a senha nova duas vezes, pelo link do e-mail (o token do link fica com o produto). Serve também
 * para aceitar o convite e criar a primeira senha (`titulo`, `frase`, `rotuloDoBotao`, `frasePronto`).
 */
export function RedefinirASenha({
  aoRedefinir,
  minimo = 8,
  ajuda,
  titulo = "Senha nova",
  frase,
  rotuloDoBotao = "Trocar a senha",
  frasePronto = "Senha trocada. Já dá para entrar com ela.",
  fraseDasSenhasDiferentes,
  fraseDoMinimo,
  links,
  acaoPronto,
  linkInvalido,
  usuario,
  rotuloDoUsuario = "E-mail",
}: RedefinirASenhaProps) {
  const frases = { fraseDoMinimo, fraseDasSenhasDiferentes };
  const [senha, setSenha] = useState("");
  const [repetida, setRepetida] = useState("");
  const { enviando, recusa, pronto, setRecusa, enviar } = useEnvio();
  const problema = repetida ? problemaDaSenha(senha, repetida, minimo, frases) : null;
  if (linkInvalido)
    return (
      <CartaoDeAcesso titulo={titulo} links={links}>
        <div className="flex flex-col gap-4">
          <RecusaDoAcesso frase={linkInvalido.frase} />
          {linkInvalido.acao}
        </div>
      </CartaoDeAcesso>
    );
  return (
    <CartaoDeAcesso titulo={titulo} frase={!pronto && frase} links={!pronto && links}>
      {pronto ? (
        <div className="flex flex-col gap-4">
          <SucessoDoAcesso frase={frasePronto} />
          {acaoPronto}
        </div>
      ) : (
        <form
          method="post"
          onSubmit={(e) => {
            const dados = new FormData(e.currentTarget);
            const p = problemaDaSenha(lido(dados, "senha"), lido(dados, "senha_repetida"), minimo, frases);
            if (p) {
              e.preventDefault();
              setRecusa(p);
              return;
            }
            void enviar((d) => aoRedefinir(lido(d, "senha")))(e);
          }}
          className="flex flex-col gap-4"
        >
          <RecusaDoAcesso frase={recusa} />
          {usuario !== undefined && (
            <CampoDoAcesso rotulo={rotuloDoUsuario} name="usuario" autoComplete="username" value={usuario} readOnly />
          )}
          <CampoDoAcesso
            senha
            rotulo="Senha nova"
            ajuda={ajuda ?? `Pelo menos ${minimo} caracteres.`}
            name="senha"
            autoComplete="new-password"
            onChange={(e) => setSenha(e.target.value)}
            required
            autoFocus
          />
          <CampoDoAcesso
            senha
            rotulo="Repita a senha"
            erro={problema ?? undefined}
            name="senha_repetida"
            autoComplete="new-password"
            onChange={(e) => setRepetida(e.target.value)}
            required
          />
          <BotaoDeEnviar enviando={enviando}>{rotuloDoBotao}</BotaoDeEnviar>
        </form>
      )}
    </CartaoDeAcesso>
  );
}
