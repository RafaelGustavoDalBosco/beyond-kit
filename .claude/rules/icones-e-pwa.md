---
paths:
  - "src/pwa/**"
  - "src/marca/**"
  - "src/casca/faixa.tsx"
  - "src/estilo/pwa.css"
  - "src/estilo/casca-extra.css"
  - "README.md"
---

# Ícones do app e PWA

- **Ícones do app** (KIT-70, 08/12/2026, Rafael): todo app serve na raiz do front `favicon.ico` (16 e 32 px), `apple-touch-icon.png` (180 px, fundo opaco) e um manifest com os ícones de 192 e 512 px e um `maskable` de 512, todos ligados no `index.html`. O `favicon.svg` é obrigatório só quando a marca é simples (sigla ou símbolo); marca ilustrada (o brasão, as artes) fica no `.ico` e nos PNG, nunca vetorizada. O menu, o login e a carga usam essa mesma imagem: nunca sigla num lugar e imagem no outro. Na `MarcaDaFaixa`, o `emblema` que é `<img>` vai sem o quadrado da cor de ação, porque a imagem já traz o fundo dela; sigla e ícone continuam com ele (27/12/2026, Rafael). O cartão do projeto no hub mostra o `apple-touch-icon` que a página declara. O ArchFlow fica como está: o favicon e o menu dele estão certos e não se mexem (09/12/2026, Rafael).
- **PWA** (11/12/2026, Rafael): todo app é instalável, todos com service worker e convite para instalar, pelo módulo do kit: o plugin `pwaDoKit` (`@dalbosco/kit/vite`) gera na raiz do build `manifest.webmanifest` (`id`, `lang` pt-BR, `scope` `/`, `standalone`, `theme_color` = a faixa e `background_color` = o fundo do produto, os ícones do KIT-70 em `/icones/`), `sw.js` e `offline.html`, e liga o manifest e o `theme-color` no `index.html`; o app nunca escreve esses arquivos à mão. O SW só faz três coisas: a página offline quando a navegação falha, o push (`titulo`, `corpo`, `url`) e o clique no aviso; nunca guarda cópia de tela nem de API. O ícone do push na barra de status do Android é a opção `badge` do `pwaDoKit` (PNG de 96 px, silhueta branca em fundo transparente); sem ela o aviso sai sem `badge`. A página offline não leva script (a CSP dos apps bloqueia o inline). O nginx do front serve `sw.js`, `offline.html` e `manifest.webmanifest` com `Cache-Control: no-cache` (o manifest como `application/manifest+json`), nunca na regra de cache longo do `.js`: senão a Cloudflare guarda o SW antigo e o celular não atualiza. A raiz chama `registrarPwa()` uma vez e põe o `ConviteDeInstalar` (Instalar no Chrome/Android, o passo a passo no iPhone; "Agora não" esconde por 30 dias). Os apps Next (archflow, Dor3D) seguem só o manifest.
