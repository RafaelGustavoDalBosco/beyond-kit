"use client";

// A moldura do cartão único, o login de todo produto (KIT-23, vinda do painel do Beyond Rewards): o degradê do
// --acao com os arcos, o cartão com a marca e o conteúdo e, embaixo dele, o brasão com o fio dourado, a assinatura e
// a versão. O que muda de um produto para outro chega por props (marca, título, frase, versão, links) e pela família
// --acao (a cor). O desenho mora no fim do publico.css (classes mc-*).

import { ArrowRight, Check, ChevronRight, LoaderCircle } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { fraseDoErro } from "../aviso/aviso";
import { Brasao } from "../marca/marca";
import { Campo, Rotulado } from "../ui/campo";
import { CampoDeSenha } from "../ui/campo-de-senha";

/**
 * A tela sem login com um cartão só: a `marca` no alto do cartão, o conteúdo (o `EntrarNoCartao`, o `EsqueciASenha`
 * ou o `RedefinirASenha`) e, embaixo do cartão, o brasão da Dal Bosco Systems com o fio dourado, a assinatura e a
 * `versao` do app.
 */
export function MolduraDoCartao({
  marca,
  versao,
  arte,
  painel,
  children,
}: {
  marca: ReactNode;
  versao?: ReactNode;
  /** A arte do produto colada à esquerda do cartão, a partir de 1024px (KIT-41): com ela, o fundo é o claro (sem
   * degradê nem arcos), a arte e o cartão formam um bloco só no meio da tela e a `marca` some do cartão, porque a arte
   * já traz o nome. Abaixo de 1024px a arte some e a marca volta ao cartão. `proporcao` é a da imagem (largura ÷
   * altura): a arte tem essa proporção na altura do bloco; se o cartão passar dela, a arte encosta embaixo e o `fundo`
   * (a cor da própria arte) completa o alto. */
  arte?: { src: string; alt: string; proporcao: number; fundo?: string };
  /** O painel desenhado no lugar da `arte` (KIT-40): o mesmo lugar, a mesma largura pela `proporcao` e as mesmas regras
   * de quando aparece; o `conteudo` traz o próprio fundo. É o login da própria Dal Bosco Systems (o hub, com o brasão no
   * painel): o painel leva o brasão e o nome, e embaixo do cartão fica só a `versao`. */
  painel?: { conteudo: ReactNode; proporcao: number };
  children: ReactNode;
}) {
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
          {painel ? (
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

/** Quanto do curso o círculo precisa andar para o gesto valer, e quanto tempo a confirmação fica na tela. */
const FIM_DO_GESTO = 0.92;
const CONFIRMACAO_MS = 900;
const FOLGA_DO_TRILHO = 8;
/** Por quanto tempo depois de soltar um arraste o clique que sobra dele é ignorado. */
const SOBRA_DO_ARRASTE_MS = 350;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Fase = "repouso" | "arrastando" | "enviando" | "confirmado";
type ErrosDoCampo = { login?: string; senha?: string };

/**
 * Entrar no cartão: o título centrado com a `frase` de apoio embaixo, e-mail e senha, o `linkEsqueci` embaixo da
 * senha à direita, o controle "Deslize para entrar" na largura toda e os `links` centrados embaixo dele. Arrastar até
 * o fim, tocar no controle e o Enter enviam o mesmo formulário, com a mesma validação e a mesma trava de envio
 * duplicado. `aoEntrar` só resolve com a sessão pronta: "Acesso confirmado" e o ✓ aparecem só depois disso, e
 * `aoConfirmar` (o redirecionamento) vem 0,9 s depois. A recusa de `aoEntrar` (as frases de 401, 429 e falha de rede
 * são do produto) aparece no aviso acima dos campos, o círculo volta ao início e o cursor vai para a senha,
 * selecionada. Com o Caps Lock ligado, o campo da senha avisa.
 * Os valores saem do FormData: o gerenciador de senhas preenche e envia antes de o React ver.
 */
export function EntrarNoCartao({
  aoEntrar,
  aoConfirmar,
  titulo,
  frase,
  linkEsqueci,
  links,
}: {
  aoEntrar: (dados: { login: string; senha: string }) => unknown;
  aoConfirmar: () => void;
  titulo: ReactNode;
  frase?: ReactNode;
  linkEsqueci?: ReactNode;
  links?: ReactNode;
}) {
  const [fase, setFase] = useState<Fase>("repouso");
  const [avanco, setAvanco] = useState(0);
  const [recusa, setRecusa] = useState<string | null>(null);
  const [erros, setErros] = useState<ErrosDoCampo>({});
  const [capsLock, setCapsLock] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const ocupado = useRef(false);
  const arraste = useRef<{ pegou: number; inicio: number; curso: number; moveu: boolean; avanco: number } | null>(null);
  const fimDoArraste = useRef(0);
  const espera = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  const voltar = () => {
    setFase("repouso");
    setAvanco(0);
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (ocupado.current) return;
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
      voltar();
      (e.currentTarget.elements.namedItem(primeiro) as HTMLInputElement).focus();
      return;
    }
    ocupado.current = true;
    setRecusa(null);
    setFase("enviando");
    setAvanco(1);
    try {
      await aoEntrar({ login, senha });
    } catch (erro) {
      ocupado.current = false;
      setRecusa(fraseDoErro(erro));
      voltar();
      // a nova tentativa fica a uma digitação: o cursor vai para a senha, já selecionada
      const campoDaSenha = form.current?.elements.namedItem("senha") as HTMLInputElement | null;
      campoDaSenha?.focus();
      campoDaSenha?.select();
      return;
    }
    setFase("confirmado");
    espera.current = window.setTimeout(aoConfirmar, CONFIRMACAO_MS);
  };

  const aoPegar = (e: PointerEvent<HTMLButtonElement>) => {
    if (ocupado.current || e.button !== 0 || !trilho.current) return;
    const curso = trilho.current.clientWidth - e.currentTarget.offsetWidth - FOLGA_DO_TRILHO;
    // O arraste parte de onde o círculo está na tela: pego no meio da volta ao início, ele para ali e segue dali,
    // sem saltar para a posição do dedo.
    const jaAndou =
      e.currentTarget.getBoundingClientRect().left - trilho.current.getBoundingClientRect().left - FOLGA_DO_TRILHO / 2;
    const avanco = jaAndou > 0.5 ? Math.min(1, jaAndou / curso) : 0;
    arraste.current = { pegou: e.clientX, inicio: e.clientX - avanco * curso, curso, moveu: false, avanco };
    if (avanco > 0) {
      setFase("arrastando");
      setAvanco(avanco);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const aoArrastar = (e: PointerEvent<HTMLButtonElement>) => {
    const a = arraste.current;
    if (!a) return;
    if (!a.moveu && Math.abs(e.clientX - a.pegou) < 4) return;
    a.moveu = true;
    a.avanco = Math.min(1, Math.max(0, (e.clientX - a.inicio) / a.curso));
    setFase("arrastando");
    setAvanco(a.avanco);
  };

  const aoSoltar = () => {
    const a = arraste.current;
    arraste.current = null;
    if (!a) return;
    if (!a.moveu) {
      // toque sem arrastar num círculo que estava voltando: ele termina a volta (o clique segue e envia)
      if (a.avanco > 0) voltar();
      return;
    }
    fimDoArraste.current = performance.now();
    if (a.avanco >= FIM_DO_GESTO) form.current?.requestSubmit();
    else voltar();
  };

  const aoCancelar = () => {
    if (!arraste.current) return;
    arraste.current = null;
    voltar();
  };

  // O toque simples: no círculo é o próprio submit; no resto da cápsula, pede o envio. O clique que o navegador
  // dispara logo depois de soltar um arraste não conta; pela janela de tempo, e não por uma marca que ficaria armada
  // e engoliria o Enter seguinte (que também chega como clique no botão de envio).
  const sobraDeArraste = () => performance.now() - fimDoArraste.current < SOBRA_DO_ARRASTE_MS;
  const aoClicarNoCirculo = (e: MouseEvent<HTMLButtonElement>) => {
    if (sobraDeArraste()) e.preventDefault();
  };
  const aoClicarNoTrilho = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button") || sobraDeArraste()) return;
    form.current?.requestSubmit();
  };

  const verCapsLock = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState("CapsLock"));

  const parado = fase === "enviando" || fase === "confirmado";
  const Sinal = fase === "confirmado" ? Check : fase === "enviando" ? LoaderCircle : ArrowRight;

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
        {recusa && (
          <div role="alert" className="aviso aviso-erro">
            <span className="min-w-0">{recusa}</span>
          </div>
        )}
        <Rotulado rotulo="E-mail" erro={erros.login}>
          <Campo name="login" type="email" autoComplete="username" required autoFocus />
        </Rotulado>
        <div>
          <Rotulado rotulo="Senha" erro={erros.senha} ajuda={capsLock ? "Caps Lock ligado." : undefined}>
            <CampoDeSenha
              name="senha"
              autoComplete="current-password"
              required
              onKeyDown={verCapsLock}
              onKeyUp={verCapsLock}
              onBlur={() => setCapsLock(false)}
            />
          </Rotulado>
          {linkEsqueci && <div className="mc-esqueci">{linkEsqueci}</div>}
        </div>
        <div
          ref={trilho}
          className="mc-deslize"
          data-fase={fase}
          style={{ "--avanco": avanco } as CSSProperties}
          onClick={aoClicarNoTrilho}
        >
          <span className="mc-deslize-cheio" aria-hidden />
          <span className="mc-deslize-convite" aria-hidden>
            Deslize para entrar
          </span>
          <span className="mc-deslize-setas" aria-hidden>
            <ChevronRight />
            <ChevronRight />
            <ChevronRight />
          </span>
          {parado && (
            <span className="mc-deslize-estado" aria-hidden>
              {fase === "confirmado" ? "Acesso confirmado" : "Entrando…"}
            </span>
          )}
          <button
            type="submit"
            className="mc-deslize-circulo"
            aria-label="Entrar"
            aria-disabled={parado || undefined}
            onPointerDown={aoPegar}
            onPointerMove={aoArrastar}
            onPointerUp={aoSoltar}
            onPointerCancel={aoCancelar}
            onClick={aoClicarNoCirculo}
          >
            <Sinal aria-hidden />
          </button>
        </div>
        <span className="sr-only" role="status">
          {fase === "confirmado" ? "Acesso confirmado" : fase === "enviando" ? "Entrando…" : ""}
        </span>
      </form>
      {links && <p className="mc-cliente">{links}</p>}
    </>
  );
}
