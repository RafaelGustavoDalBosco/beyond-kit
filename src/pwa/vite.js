// O PWA de todo app (.claude/rules/icones-e-pwa.md): o plugin gera na raiz do build o manifest, o service worker e a página
// offline, e liga o manifest e o theme-color no index.html. No `npm run dev` serve os mesmos três arquivos.
// É JavaScript puro porque o vite.config.ts carrega o plugin pelo Node, que não lê TypeScript dentro de node_modules.

import { createHash } from "node:crypto";

const escapar = (texto) => String(texto).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// O SW faz três coisas e nada mais: a página offline quando a navegação falha, o push e o clique no aviso.
// Nunca guarda tela nem API: os dados são por usuário, e uma cópia velha no aparelho mostraria dado errado.
const SW = `
const CACHE = "pwa-__VERSAO__";
const OFFLINE = "/offline.html";
const ICONE = "__ICONE__";

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(CACHE).then((c) => c.addAll([OFFLINE, ICONE])));
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.mode === "navigate") {
    evento.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
    return;
  }
  // O ícone da página offline sai do cache só quando a rede falha.
  if (new URL(request.url).pathname === ICONE) {
    evento.respondWith(fetch(request).catch(() => caches.match(ICONE)));
  }
});

self.addEventListener("push", (evento) => {
  let dados = {};
  try {
    dados = evento.data ? evento.data.json() : {};
  } catch {
    dados = { corpo: evento.data ? evento.data.text() : "" };
  }
  evento.waitUntil(
    self.registration.showNotification(dados.titulo || "", {
      body: dados.corpo || "",
      icon: ICONE,
      lang: "pt-BR",
      data: { url: dados.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = new URL(evento.notification.data?.url || "/", self.location.origin).href;
  evento.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((janelas) => {
      const aberta = janelas.find((j) => j.url.startsWith(self.location.origin));
      if (aberta) return aberta.navigate(url).then((j) => (j || aberta).focus());
      return self.clients.openWindow(url);
    }),
  );
});
`;

// Sem script nenhum: a CSP dos apps (script-src 'self') bloqueia o inline. O link vazio abre de novo a mesma tela.
const paginaOffline = ({ nome, faixa, fundo, icone }) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="theme-color" content="${escapar(faixa)}" />
<title>Sem conexão · ${escapar(nome)}</title>
<style>
  html, body { height: 100%; margin: 0; }
  body { display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: ${fundo}; color: #1f1d2b;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; text-align: center; }
  main { max-width: 340px; }
  img { width: 72px; height: 72px; border-radius: 18px; }
  h1 { margin: 20px 0 8px; font-size: 20px; font-weight: 600; }
  p { margin: 0 0 24px; font-size: 15px; line-height: 1.5; color: #55526a; }
  a { display: inline-flex; align-items: center; height: 44px; padding: 0 22px; border-radius: 12px; background: ${faixa};
    color: #fff; font-size: 15px; font-weight: 600; text-decoration: none; }
</style>
</head>
<body>
<main>
  <img src="${escapar(icone)}" alt="" />
  <h1>Sem conexão</h1>
  <p>O ${escapar(nome)} precisa de internet. Assim que ela voltar, a tela abre de novo.</p>
  <a href="">Tentar de novo</a>
</main>
</body>
</html>
`;

/**
 * @param {import("./vite").OpcoesDoPwa} opcoes
 * @returns {import("vite").Plugin}
 */
export function pwaDoKit({ nome, nomeCurto, descricao, inicio = "/", faixa, fundo, badge }) {
  const icone = "/icones/icone-192.png";
  const manifest = {
    id: "/",
    name: nome,
    short_name: nomeCurto,
    ...(descricao ? { description: descricao } : {}),
    lang: "pt-BR",
    start_url: inicio,
    scope: "/",
    display: "standalone",
    background_color: fundo,
    theme_color: faixa,
    icons: [
      { src: icone, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icones/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  const offline = paginaOffline({ nome: nomeCurto, faixa, fundo, icone });
  const base = badge ? SW.replace("icon: ICONE,", `icon: ICONE,\n      badge: ${JSON.stringify(badge)},`) : SW;
  // O cache muda de nome quando muda a página offline ou o SW: o SW novo apaga o antigo.
  const versao = createHash("sha256").update(offline + base).digest("hex").slice(0, 10);
  const sw = base.replace("__VERSAO__", versao).replace("__ICONE__", icone).trimStart();

  const arquivos = {
    "manifest.webmanifest": { conteudo: `${JSON.stringify(manifest, null, 2)}\n`, tipo: "application/manifest+json" },
    "sw.js": { conteudo: sw, tipo: "text/javascript" },
    "offline.html": { conteudo: offline, tipo: "text/html" },
  };

  return {
    name: "dalbosco-kit-pwa",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const arquivo = arquivos[(req.url ?? "").split("?")[0].slice(1)];
        if (!arquivo) return next();
        res.setHeader("Content-Type", `${arquivo.tipo}; charset=utf-8`);
        res.setHeader("Cache-Control", "no-cache");
        res.end(arquivo.conteudo);
      });
    },
    generateBundle() {
      for (const [fileName, { conteudo }] of Object.entries(arquivos)) this.emitFile({ type: "asset", fileName, source: conteudo });
    },
    transformIndexHtml() {
      return [
        { tag: "link", attrs: { rel: "manifest", href: "/manifest.webmanifest" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "theme-color", content: faixa }, injectTo: "head" },
      ];
    },
  };
}
