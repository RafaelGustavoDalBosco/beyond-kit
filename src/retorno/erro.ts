// A leitura de um erro da API para o aviso e para o `ErroDeCarga`: a frase e a situação. O kit não conhece a classe
// de erro do app: lê o que o erro traz (`status`, `detail` ou `message`, `requestId`); o app que guarda o erro de outro
// jeito troca a frase com o `definirTextoDoErro`.

/** O que o erro diz da falha: sem rede, de sistema (5xx), sem acesso (403), fora do plano (402) ou outra recusa. */
export type SituacaoDoErro = "rede" | "sistema" | "sem-acesso" | "plano" | "erro";

type ErroLido = { status?: number; detail?: unknown; message?: unknown; requestId?: unknown; name?: unknown };

const FRASE_DA_REDE = "Sem conexão com o servidor. Confira a internet e tente de novo.";

function lido(erro: unknown): ErroLido {
  return erro && typeof erro === "object" ? (erro as ErroLido) : {};
}

// O `fetch` que não chega ao servidor sai como TypeError ("Failed to fetch", "Load failed", "NetworkError…").
function caiuARede(erro: unknown) {
  const e = lido(erro);
  return e.status === undefined && e.name === "TypeError" && typeof e.message === "string" && /fetch|network|load failed/i.test(e.message);
}

/** A situação do erro, pelo `status` que ele traz. */
export function situacaoDoErro(erro: unknown): SituacaoDoErro {
  if (caiuARede(erro)) return "rede";
  const status = lido(erro).status;
  if (typeof status !== "number") return "erro";
  if (status === 402) return "plano";
  if (status === 403) return "sem-acesso";
  if (status >= 500) return "sistema";
  return "erro";
}

let doApp: ((erro: unknown) => string | undefined) | undefined;

/** Troca a frase do erro em todo o kit (o `avisar.erro` e o `ErroDeCarga`). O que ela devolver `undefined` cai na frase do kit. */
export function definirTextoDoErro(fn: ((erro: unknown) => string | undefined) | undefined) {
  doApp = fn;
}

/** A frase de um erro: o texto, o `detail` da API ou a `message`; na queda da rede, a frase dela; no 5xx, o código para o suporte. */
export function textoDoErro(erro: unknown): string {
  if (typeof erro === "string") return erro;
  const doProduto = doApp?.(erro);
  if (doProduto !== undefined) return doProduto;
  if (caiuARede(erro)) return FRASE_DA_REDE;
  const e = lido(erro);
  const frase = typeof e.detail === "string" && e.detail ? e.detail : typeof e.message === "string" && e.message ? e.message : String(erro ?? "Erro desconhecido");
  const codigo = typeof e.status === "number" && e.status >= 500 && e.requestId ? `Código ${String(e.requestId)}` : "";
  return [frase, codigo].filter(Boolean).join(" · ");
}
