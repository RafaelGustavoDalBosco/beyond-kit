# @dalbosco/kit

O kit de UI da Dal Bosco Systems, escrito do zero: fundo lavanda claro, cartões claros com fio, texto em tinta escura, ação e cabeçalho em faixa índigo, com o brasão e a pílula ativa em lilás (a paleta Índigo do hub). Fonte Sora em tudo, sem caixa alta; Geist Mono só no que é código. Temas claro e escuro. Fonte TypeScript e CSS, sem build: cada app compila com o Tailwind 4 dele.

Para Vite + React 19 + TypeScript + TanStack Router + TanStack Query + Tailwind 4. Adotam: hub, beyond-payments, beyond-rewards, beyond-data (Data e Fiscal), ethos-integra, beyond-metric e beyond-trade.

## Instalar

```sh
npm i https://github.com/RafaelGustavoDalBosco/beyond-kit/archive/refs/tags/v1.0.0.tar.gz
npm i radix-ui lucide-react clsx tailwind-merge @tanstack/react-table @tanstack/react-router
```

No `index.css` do app:

```css
@import "tailwindcss";
@import "@dalbosco/kit/css";
@source "../node_modules/@dalbosco/kit/src";
```

No `vite.config.ts`, o kit fica fora do pré-empacotamento do dev: ele é fonte TypeScript e traz as imagens da marca por `new URL(..., import.meta.url)`, e sem isso o caminho delas se perde no `npm run dev`.

```ts
export default defineConfig({
  optimizeDeps: { exclude: ["@dalbosco/kit"] },
});
```

As fontes vêm junto (`@fontsource-variable/sora` e `@fontsource-variable/jetbrains-mono`); nada de Google Fonts.

## Tema

O tema fica em `<html data-tema="claro|escuro">`. Sem escolha salva o app abre no claro e nunca segue o tema do sistema. Para não piscar, o `SCRIPT_DO_TEMA` (`@dalbosco/kit/script-do-tema`) vai no `<head>` do `index.html`. `useTema()` e `BotaoDeTema` trocam o tema.

## Produto

Os componentes são os mesmos em todo produto; as cores são de cada um. A paleta Índigo (lavanda claro, índigo e lilás) é a do hub, o padrão do kit; nenhum produto a herda. As paletas dos produtos já vêm no kit (`src/estilo/produtos.css`), no claro e no escuro: o app só liga o produto no `<html>`.

```html
<html lang="pt-BR" data-produto="fiscal">
```

| `data-produto` | Cor |
| --- | --- |
| `payments` | verde-petróleo |
| `rewards` | azul vivo |
| `data` | azul |
| `fiscal` | roxo |
| `ethos` | azul |
| `metric` | verde |
| `trade` | cobre |

Sem `data-produto` vale a paleta do hub. O `data-produto` vai no `<html>`, nunca num invólucro: modal, menu, aviso e paleta abrem em portal no `<body>`. A marca d'água da `Faixa` é do produto (ou nenhuma); o brasão é do hub.

## Uma vez na raiz do app

```tsx
import { Avisos, Confirmacoes, ProvedorDeDicas } from "@dalbosco/kit";

<ProvedorDeDicas>
  <App />
  <Avisos />
  <Confirmacoes />
</ProvedorDeDicas>
```

`avisar.sucesso("Salvo.")`, `avisar.erro("Não salvou.")` e `await confirmar({ titulo, tom: "perigo" })` funcionam de qualquer lugar.

`avisar.erro` aceita também o próprio erro da API (`onError: (e) => avisar.erro(e)`): a frase sai do `textoDoErro`, que lê o `detail` (ou a `message`), dá a frase da queda da rede e, no 5xx, junta o `Código <requestId>`. O erro do app que guarda isso de outro jeito liga a frase dele uma vez: `definirTextoDoErro((e) => (e instanceof ErroDoApp ? e.frase : undefined))`.

## PWA

Todo app é instalável. No `vite.config.ts`, o `pwaDoKit` gera na raiz do build o `manifest.webmanifest`, o `sw.js` e o `offline.html`, e liga o manifest e o `theme-color` no `index.html` (o app não escreve nenhum deles). Os ícones são os do padrão em `public/icones/` (`icone-192.png`, `icone-512.png`, `icone-maskable-512.png`).

```ts
import { pwaDoKit } from "@dalbosco/kit/vite";

plugins: [react(), tailwindcss(), pwaDoKit({ nome: "Beyond Data", nomeCurto: "Data", inicio: "/", faixa: "#0a1e5e", fundo: "#f4f6fb" })],
```

Na raiz, `registrarPwa()` antes do `createRoot` e o `ConviteDeInstalar` ao lado dos `Avisos`:

```tsx
registrarPwa();
<ConviteDeInstalar nome="Data" />
```

O SW mostra a página offline quando a navegação falha e entrega o push que o backend manda (`{ titulo, corpo, url }`); o clique abre a `url` na janela do app. Nunca guarda tela nem API. App que manda push passa também o `badge` ao `pwaDoKit` (`badge: "/icones/icone-badge-96.png"`): o PNG de 96 px, silhueta branca em fundo transparente, que o Android mostra na barra de status.

## A casca

O cabeçalho é a `Faixa`: a barra (marca, navegação, busca, avisos, tema) e um corpo que muda por tela.

```tsx
import { Faixa, BarraDaFaixa, MarcaDaFaixa, NavegacaoDaFaixa, CorpoDaFaixa, NumerosDaFaixa, NumeroDaFaixa, Tela, SRC_DO_BRASAO } from "@dalbosco/kit";
import { EloDaFaixa } from "@dalbosco/kit/tanstack";

<Faixa marcaDagua={SRC_DO_BRASAO}>
  <BarraDaFaixa
    marca={<MarcaDaFaixa nome="Dal Bosco Systems" apoio="Hub" />}
    navegacao={<NavegacaoDaFaixa><EloDaFaixa to="/" activeOptions={{ exact: true }}>Hoje</EloDaFaixa></NavegacaoDaFaixa>}
  />
  <CorpoDaFaixa numeros={<NumerosDaFaixa><NumeroDaFaixa rotulo="Tarefas abertas" valor="49" /></NumerosDaFaixa>}>
    <h1 className="db-display">Bom dia.</h1>
  </CorpoDaFaixa>
</Faixa>
<Tela>...</Tela>
```

Na casca que já tem o `<main>`, a `Tela semMain` sai num `<div>`.

Tela interna: `variante="tela"`, com a trilha, o título, as ações e as `AbasDaFaixa` no corpo. Tela com totais: `sobe` na `Faixa` e na `Tela`, para o primeiro bloco subir sobre a faixa. Sobre a faixa, botão, aba, contador e segmentado trocam de cor sozinhos, e o botão primário sai em ouro. App com mais de 8 telas usa o `MenuLateral`; no celular, a `BarraDoCelular`.

- **Marca do produto**: `MarcaDaFaixa emblema={<img src={icone} alt="" />}` troca o escudo pelo ícone do produto (a `<img>` sem fundo, que ela já traz; sigla e ícone no quadrado da cor de ação); `MarcaDoProduto asChild` com o `Link` filho vira link.
- **Menu lateral**: `recolhido` deixa só os ícones a partir de 961px (o nome vai na dica: o texto do item ou a `dica` dele) e `aoRecolher` põe o botão de recolher ao lado da marca; quem lembra a escolha é o app. Com `gaveta`, até 960px o menu sai da tela e abre por cima, sobre um véu, com `aberto`; o véu, o Esc e a escolha de um item chamam o `aoFechar`.
- **Barra do celular**: o item que abre algo (o "Menu" da gaveta) é o `BotaoDaBarra`, com o `aria-expanded` e o `aria-controls` do app.
- **Contexto na barra**: no app de menu lateral, o que vale para todas as telas de dentro de um registro vai à esquerda da barra, no `ContextoDaFaixa` (entra no `marca` da `BarraDaFaixa`): o `SeletorDoContexto` (sigla, nome e apoio; é o gatilho da troca, a lista é do app, no `Flutuante`; `fixo` para quem só tem um), o `PassoDePeriodo` (anterior, o aberto e o próximo; sem `aoAvancar` o passo desliga; `marca="parcial"` no período em andamento; `larguraDoPeriodo="9rem"` fixa a largura mínima do período, para as setas não andarem) e o `SinalDoContexto` (em dia só o ponto e o texto; `tom="erro"` pinta o sinal inteiro; `trabalhando` troca o ponto pelo giro, ou pelo `icone`).

```tsx
<BarraDaFaixa
  marca={
    <ContextoDaFaixa>
      <SeletorDoContexto sigla="MR" nome="Mercado Rocha Ltda" apoio="12.345.678/0001-90 · Lucro Presumido" onClick={abrirATroca} />
      <PassoDePeriodo aria-label="Competência" periodo="Nov 2026" aoVoltar={voltar} aoAvancar={avancar} />
      <SinalDoContexto>Leitura do ERP · hoje, 08:12</SinalDoContexto>
    </ContextoDaFaixa>
  }
  acoes={...}
/>
```

```tsx
<MenuLateral id="menu" gaveta aberto={aberto} aoFechar={() => setAberto(false)} recolhido={recolhido} aoRecolher={alternar} marca={<MarcaDaFaixa asChild nome="Beyond Data" emblema={<img src={icone} alt="" />}><Link to="/" /></MarcaDaFaixa>}>...</MenuLateral>
<BarraDoCelular><BotaoDaBarra icone={<Menu />} aria-controls="menu" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>Menu</BotaoDaBarra></BarraDoCelular>
```

O núcleo não importa roteador: todo item de navegação aceita `asChild`. Os `Elo*` de `@dalbosco/kit/tanstack` já ligam o `Link` do TanStack Router e marcam o ativo.

## Listas e telas

- Lista de registros é `Linha` em `Lista`: `aoAbrir` torna a linha inteira clicável, `colunas` alinha data, valor e selo entre as linhas, e `aoMarcar` põe a caixa na frente.
- Registro inativo: `apagada` na `Linha` (esmaece, continua clicável). Nome das colunas: `CabecaDaLista` como primeira filha da `Lista`, com `titulo` e as mesmas `colunas` (largura, `numero`) das linhas; `marcar`, `icone`, `direita` e `seta` guardam o lugar do que as linhas têm, para alinhar.
- Dados de um registro em `Pares`: cada par aceita `dica` (o ⓘ ao lado do rótulo), `partes` (o valor em pedaços separados por ponto, como código e descrição) e `acao` (um `Botao tipo="link"` no fim do valor).
- Primeira carga com `EsqueletoDeLista` ou `EsqueletoDeBloco`; falha com `ErroDeCarga aoTentar`. Com `erro`, o título sai da situação (`situacaoDoErro`: 403 "Sem acesso" e 402 "Disponível no plano", os dois sem o "Tentar de novo") e, sem filhos, a frase do `textoDoErro`; `acaoExtra` põe um botão ao lado, fixo ou por situação (`(s) => s === "sistema" && <FalarComOSuporte />`).
- `Lista atalhos`: J/K levam o foco pelas linhas que abrem (o Enter abre); com um diálogo por cima, J/K são dele. Na `Tabela` ou em lista própria: `useAtalhosDaLista(ref, "tr[tabindex]")`.
- `Pares vazio={<SemDado />}` troca o "não informado" do valor vazio pelo vazio do produto.
- O que uma mudança troca: `DePara` na linha (o antigo riscado e o novo) e, quando a troca é o assunto, `DeParaEmCaixas`: o hoje e o proposto lado a lado, só o "para" tingido, com `rotuloDe`/`rotuloPara` e apoio; `conferir` é o "para" sem valor certo (tracejado, sem tinta), `codigo` põe os valores na fonte de código e `tamanho="p"` cabe na linha de uma lista.
- Campo que se lê como texto e edita ao clicar, salvando na hora: `TextoNoLugar`, `NumeroNoLugar`, `DataNoLugar`, `SelecaoNoLugar` e `SeloNoLugar`.
- Quem arrasta com biblioteca de fora (para reordenar dentro da coluna) usa `ColunaDeQuadro` e o `CartaoDoQuadro` solto; o `Quadro` do kit é para o arraste simples entre colunas. `aoAbrir` no `CartaoDoQuadro` torna o cartão inteiro clicável (e botão no teclado) e `aberto` marca o do registro aberto.
- O conteúdo da tela de Novidades é a `Novidades`: recebe as `versoes` do `GET /novidades` e a `versaoAtual` (selo "Versão atual"), um cartão por versão com os itens em Novidades, Melhorias e Correções (só o `texto`); `rotulos` troca o nome das seções, `formatarData` a data e `pe` vai embaixo (a `Paginacao`).
- No `Calendario`, `tom: "neutro"` é o evento que não pede nada (pendente, cancelado), distinguido pelo sinal no título.
- A conversa de um chamado é a `Conversa` com as `MensagemDaConversa` (`autor`, `quando`): à esquerda em cartão, `lado="direita"` em fundo neutro (a resposta do suporte).

### Tabela

- Cada `<tr>` leva `data-linha` com o id da linha (o `idDaLinha`); ao fechar o detalhe (`escolhida` volta a `undefined`), o foco volta à linha que estava aberta.
- `meta: { fixaADireita: true }` prende a última coluna à direita na rolagem; `acoesSempreVisiveis` deixa os botões do `acoesDaLinha` sempre à vista.
- `meta: { escondeNoCelular: true }` tira a coluna abaixo de 720px (a de apoio); sem ela, a tabela rola de lado.
- Linhas a mais: `subLinha` (uma linha da largura toda abaixo da linha; com `BotaoDeExpandir` numa célula vira a linha que expande), `grupoDaLinha` e `cabecaDoGrupo` (linha de grupo a cada troca; os dados vêm na ordem dos grupos) e `pe` (`<tr>` extras no pé, para total com `colSpan`).
- `Paginacao` escreve os números em pt-BR e some com os botões quando há uma página só.
- `BarraDeLote`: `variante="clara"` (superfície com borda, no lugar da pílula escura) e `quebrar` (os filhos quebram linha quando não cabem).

## Números e progresso

- `FaixaDeNumeros` com um número só deixa o cartão inteiro para ele (também `colunas={1}`); com mais números que `colunas`, quebra em linhas com o fio entre elas.
- `ResumoDeNumeros`: os números pequenos no alto de uma ficha, sem cartão (`itens` com `rotulo`, `valor`, `tom` e `apoio`), em `colunas` (3 sem ela; 2 no celular), com o `principal` em destaque à esquerda.
- `ContaEmLinhas` com `LinhaDaConta`: a conta linha a linha, rótulo (e `apoio`) à esquerda e valor à direita; `negativo` escreve o "−", `total` fecha a conta com o fio em cima e `divididas` põe o fio entre as linhas.
- `Numero`: `tom="apagado"` é o número que não conta (prescrito, fora do prazo); `escolhido` com `aoAbrir` marca o número que filtra a lista (`aria-pressed`); `estimativa` põe o "≈" e a `unidade` dentro do valor, sob o pontilhado.
- `Progresso tom="neutro"`: a barra na cor do texto, para o que é só dado.
- `ProgressoPorStatus`: a barra dividida por status, com a legenda de sinal e contagem.
- `CartaoDeEfeito`: o número que tem sentido próprio e não se soma aos vizinhos. O `rotulo` e o `icone` dizem o sentido, o `tom` (`ok`, `info`, `atencao`, `erro`, `acao`) só acompanha; `estimativa` põe o "≈"; `tom="apagado"` é o cartão sem valor (não avaliável); `carregando` mostra o esqueleto; `acao` com `aoAbrir` (ou `asChild` e o `Link` filho) faz o cartão inteiro abrir o detalhe. Vários lado a lado vão no `Efeitos`.
- `Cascata`: a conta de somar e tirar em barras. Cada linha traz o `valor` escrito e a `quantia` em número (só para o tamanho da barra); `operacao` `tira` desconta e `total` fecha a conta, com o sinal escrito antes do rótulo.
- `ReguaDeMeses`: os meses numa linha, cada um `completo`, `parcial` ou `falta`. Leva o `aria-label` com a contagem, e a mesma contagem vai escrita ao lado: a cor não fala sozinha.

```tsx
<Efeitos>
  <CartaoDeEfeito tom="ok" icone={<TrendingDown />} rotulo="Reduz imposto" unidade="R$" valor="4.218,40" apoio="14 correções" acao="Abrir as notas" aoAbrir={abrir} />
  <CartaoDeEfeito tom="info" icone={<Plus />} rotulo="Ganha crédito" unidade="R$" valor="2.906,15" estimativa />
</Efeitos>
<Cascata
  linhas={[
    { rotulo: "Débitos das saídas", valor: "R$ 142.318,77", quantia: 142318.77 },
    { rotulo: "Créditos das entradas", valor: "R$ 80.278,25", quantia: 80278.25, operacao: "tira", tom: "ok" },
    { rotulo: "ICMS a recolher", valor: "R$ 62.040,52", quantia: 62040.52, operacao: "total" },
  ]}
/>
<ReguaDeMeses aria-label="10 completos, 1 parcial, falta 1" meses={[{ estado: "completo", letra: "D" }, { estado: "parcial", letra: "J" }, { estado: "falta", letra: "F" }]} />
```

```tsx
<ProgressoPorStatus
  partes={[
    { rotulo: "concluídas", quantidade: 4, tom: "ok", sinal: "●" },
    { rotulo: "em revisão", quantidade: 1, tom: "atencao", sinal: "◑" },
    { rotulo: "em andamento", quantidade: 2, tom: "info", sinal: "◔" },
    { rotulo: "a fazer", quantidade: 3, sinal: "○", naBarra: false },
  ]}
/>
```

## Botões, escolhas e formulário

- `Botao`: `tipo="perigoSuave"` (fundo suave na cor do erro) abre a confirmação do que apaga ou encerra; o `perigo` cheio fica para o que apaga de fato. `tamanho="pp"` (28px, texto 12,5px) é para dentro de caixa flutuante, abaixo do `p` (32px). Desligado com `porque`, mostra a dica do motivo no foco e ao passar o mouse. Em `carregando` o texto fica e o giro (ou o ícone do app) entra antes; `textoCarregando="Salvando"` troca o texto enquanto carrega.
- `Pilula`: `tamanho="pp"` (28px), o mesmo da caixa flutuante.
- `Segmentado`: a opção leva `dica`; com `desativado`, a dica diz por que está travada. `AbasSoltas`: o item leva `desativada` (não abre, as setas pulam) e `dica`.
- `GradeDeFormulario colunas={4}`: 4 colunas, 2 abaixo de 1024px, 1 no celular.
- `Deslizante`: o controle de faixa (`valor`, `aoMudar`, `minimo`, `maximo`, `passo`), com a parte até o valor na cor da ação.
- `SoltarArquivos`: `escolhido` mostra o nome do arquivo no lugar do título e troca o botão por "Trocar arquivo"; o que vem fora do `aceita` aparece num aviso embaixo, em vez de sumir calado. Dentro de um `Campo`, a área vira um grupo com o rótulo e a frase de apoio dele.

## Deslizes e o ícone do app

- `IconeDoApp`: o ícone do produto trabalhando, no lugar do giro onde o sistema trabalha pelo usuário. O produto passa o `<svg>` com as partes marcadas, `data-parte="barra"` (acendem em sequência, na ordem do documento) ou `data-parte="visto"` (o traço se desenha); `modo` `vivo` (laço, o padrão), `progresso` (com `progresso` de 0 a 1) ou `parado`; `tamanho` (px, 24 sem ele) e `rotulo` (sem ele, só enfeite). Com o movimento reduzido, fica parado.
- `ProvedorDoIconeDoApp icone={<svg>...</svg>}` na raiz do app é o padrão: com ele, o `Botao` em `carregando`, o `Recarregando`, a `CargaDoBrasao` e o Enviando dos dois deslizes trocam o giro pelo ícone do produto vivo, sem prop em cada uso (o `icone` do deslize, quando vem, ganha do provedor). Sem o provedor, fica o giro.
- `DeslizeDeEntrar`: a pílula estica atrás do dedo; arrastar até 92%, clicar ou o Enter chamam o `aoEntrar` (sem ele, a pílula é o submit do formulário em volta). `fase` (`pronto`, `enviando`, `confirmado`, `recusado`) vem do produto; `recusa` é a frase do trilho vermelho, que sacode e volta em 1,5 s.
- `DeslizeDeAssinar`: a caneta na linha tracejada; só o gesto de uma pessoa (94% da linha, ou as setas e o End) chama o `aoAssinar`, nunca o clique nem o Enter. `fase` (`pronto`, `enviando`, `confirmado`); `travado="Aceite e senha primeiro"` trava com o motivo.
- Nos dois, `icone` é o mesmo `<svg>` do `IconeDoApp` e passá-lo é o padrão de todo app: no Enviando ele anima (sem ele, o giro, só para quem ainda não tem o SVG), e `rotulo`, `rotuloEnviando` e `rotuloConfirmado` trocam os textos. O produto põe `fase="enviando"` já no `aoEntrar`/`aoAssinar`; senão a pílula volta ao começo.

```tsx
const ICONE = <svg viewBox="0 0 512 512">...<rect data-parte="barra" .../><rect data-parte="barra" .../><rect data-parte="barra" .../></svg>;
<IconeDoApp modo="progresso" progresso={0.4} tamanho={20}>{ICONE}</IconeDoApp>
<DeslizeDeAssinar aoAssinar={assinar} fase={assinatura.isPending ? "enviando" : feito ? "confirmado" : "pronto"} travado={!aceite && "Aceite e senha primeiro"} icone={ICONE} />
```

## Detalhe em modal

O detalhe de um registro abre em modal; o que abre de dentro dele entra na pilha do mesmo modal, nunca num modal por cima.

- **Dentro de uma tela** (o cliente, o contrato): `useDetalhe<T>()` e `Detalhe`, com título, selos, ações, trilha da pilha, "N de M" e pé. `SecaoDoDetalhe` separa os blocos (`acoes` põe o "Editar" do bloco à direita do rótulo) e `ValorEmDestaque` mostra o número grande do registro.
- **Dentro de uma tela, com link** (o chamado em `?t=42`): `useDetalheNaUrl("t")` de `@dalbosco/kit/tanstack`, com o mesmo retorno do `useDetalhe<string>`; o voltar do navegador fecha.
- **De qualquer tela, com link** (a tarefa): o registro de fichas. O app declara os tipos num `RegistroDeFichas`, põe a `PilhaDeFichas` uma vez na casca e abre com `useFichas()` de `@dalbosco/kit/tanstack`, que guarda a pilha no `?ficha=` da rota.

```tsx
const detalhe = useDetalhe<number>();
<Linha titulo={c.nome} aoAbrir={() => detalhe.abrir(c.id)} />
{detalhe.topo && <Detalhe titulo="Cliente" aoFechar={detalhe.fechar}>...</Detalhe>}
```

## Modal e confirmação

- **Tamanhos do `Modal`** (e do `Detalhe`): `p` 420, `m` 560, `g` 880, `xg` 1040, `xxg` 1360 e `cheio` (a tela inteira, menos o respiro do véu). `maximizavel` põe o botão de maximizar ao lado do X (na `BarraDaPilha` ou na `CabecaDoModal`), que alterna o tamanho com o `cheio`; `MaximizarModal` é esse botão, para quem monta a barra à mão.
- **`preso`** no `Modal` (e no `Detalhe`): enquanto grava, nem o Esc, nem o clique fora, nem o X fecham (o X fica desligado).
- **No celular** (abaixo de 720px) o `Modal` e o `Detalhe` ocupam sempre a tela inteira, sem raio; a `Confirmacao` continua pequena no centro.
- **`BarraDaPilha`**: `aoIrPara(nivel)` torna os níveis de antes da trilha botões que saltam direto para eles (o `irPara` do `useDetalhe` e do `useFichas`; a `PilhaDeFichas` já liga); `nomes` dá o nome do tipo aos botões e à posição (`{ anterior: "Nota anterior", proxima: "Próxima nota", posicao: "nota" }`); o "N de M" sai com milhar ("3 de 1.234"). O J/K não age com outro diálogo por cima (a confirmação). O `Detalhe` repassa `aoIrPara` e `nomes`.
- **`Confirmacao`**: os filhos são o corpo, dentro do formulário (o campo do motivo; o Enter nele confirma), e `bloqueado` trava o botão (o motivo vazio). A `palavra` se compara sem maiúsculas, acentos, espaços nem pontuação (o CNPJ vale com ou sem máscara). Com `carregando`, nem o Esc nem o Cancelar fecham. `gestoHumano`: só o clique de uma pessoa confirma (nem o Enter nem script), para o que chama serviço pago ou não se desfaz.
- **`confirmar`** aceita `rotuloDeCancelar` ("Voltar"), `texto` rico (parágrafos, o valor em negrito; na `Confirmacao` também), `gestoHumano` e `acao`: com a `acao`, a confirmação fica aberta com o botão girando até ela terminar, e só então a promessa dá `true`; se ela falha, a confirmação continua aberta (o erro é de quem chamou mostrar).

```tsx
await confirmar({ titulo: "Gerar os fechamentos", rotulo: "Gerar", acao: () => gerar.mutateAsync() });

<Confirmacao aberto={aberta} aoFechar={fechar} aoConfirmar={rejeitar} titulo="Rejeitar a correção?" tom="atencao" rotulo="Rejeitar" bloqueado={!motivo.trim()} carregando={rejeicao.isPending}>
  <textarea className="db-input" aria-label="Motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
</Confirmacao>
```

## Sobreposições, avisos e busca

- **Caixa flutuante com campo e lista** (a troca de empresa, o sino): `Flutuante`, `GatilhoDoFlutuante` e `ConteudoDoFlutuante` (`rotulo`, `largura`, `lado`, `alinhamento`), com `CampoDoFlutuante` no topo (foco ao abrir), `RotuloDoFlutuante`, `ItemDoFlutuante` (`icone`, `apoio`, `marcado`, `aoEscolher`, `asChild` para o `Link`) e `VazioDoFlutuante`. As setas andam entre os itens; Esc, clique fora e escolher fecham.
- `Dica abreAoToque`: no celular o toque no filho abre e fecha a dica; o toque fora fecha.
- `Paleta buscando`: giro no campo e "Buscando…" enquanto o app espera o `aoBuscar`. O Tab pula para o primeiro item do próximo grupo; o Shift Tab volta.
- `Avisos posicao="cima"` põe a pilha no alto; `folga` (px) afasta da borda para não cobrir uma barra fixa do app. A barra de lote da `Tabela` já afasta a pilha sozinha.
- `Copiar`: se o navegador recusa a cópia, sai o `avisar.erro`; `aoFalhar` troca esse aviso pelo do app.
- `CampoDeBusca soNoEnter`: o `aoBuscar` sai só no Enter e ao limpar; o `aoMudar` segue a cada tecla.

## Páginas públicas

Os blocos de `home` são para quem quiser usá-los. `HeroiDoProduto provas={[<><b>ICMS, ST, PIS/COFINS</b> e IPI</>, ...]}` põe a fila de provas curtas embaixo dos botões. A `MolduraPublica` tem três larguras: a padrão (448px), `larga` (672px) e `ampla` (960px, para tabela ou formulário largo). O `titulo` dela é opcional (sem ele o assunto vai no `CartaoPublico`) e a `versao` sai ao lado da assinatura no pé. O `RodapePublico` com `marca`, `resumo` e `colunas` (`{ titulo, links, rotulo? }`) vira o rodapé da home: a marca, o resumo e as colunas de links em cima, a assinatura embaixo.

## Login

O login de todo produto é a `MolduraDoCartao` com o `EntrarNoCartao` ("Deslize para entrar"), mais o `EsqueciASenha` e o `RedefinirASenha`. O produto passa a arte, a marca, o título, a frase, a versão e os links; as mensagens de erro ficam no `aoEntrar` dele. O login é por cookie httpOnly: o kit nunca guarda nem lê token.

- `EntrarNoCartao`: o deslize é o `DeslizeDeEntrar`, e `icone` (o `<svg>` do produto) anima no Entrando; `loginInicial` e `senhaInicial` abrem os campos preenchidos (vindo do redefinir); `sucesso` mostra o aviso verde até a primeira tentativa ("Senha redefinida"); a frase da recusa aparece só no trilho do deslize; `acaoDaRecusa(erro)` põe uma ação embaixo dele ("Reenviar a confirmação").
- `RedefinirASenha`: `linkInvalido={{ frase, acao }}` mostra a recusa no lugar do formulário (link vencido ou usado); `usuario` (e `rotuloDoUsuario`, padrão "E-mail") põe o usuário num campo só leitura para o gerenciador de senhas.
- `MolduraDoCartao`: com `painel`, o painel toma o lugar da arte e embaixo do cartão fica só a `versao`; com `painel.assinatura` o painel continua e o pé é o de sempre (brasão, fio, assinatura e versão).
- Peças soltas para as telas de acesso do produto (cadastro, confirmação, aceite) dentro da moldura: `CartaoDeAcesso` (`rotulo` acima do título, título, frase, conteúdo e links do pé), `CampoDoAcesso` (`rotulo`, `erro`, `ajuda`, `senha` com o olho), `BotaoDeEnviar` (`enviando`), `RecusaDoAcesso` (`frase`, `acao`), `SucessoDoAcesso` e `AtencaoDoAcesso` (⚠, `frase`, `acao`: o link inválido, o SSO que não entrou). O formulário próprio dentro do cartão usa o `useEnvio` (`enviando`, `recusa`, `pronto`, `enviar`).

## Áreas

| Pasta | O que tem |
| --- | --- |
| `acoes` | botão, grupo de botões, copiar, tecla, deslizes de entrar e de assinar |
| `formulario` | campo, entradas, moeda (qualquer moeda e casas), máscaras (CNPJ com letras), senha, busca com resultados, segredo, link público, escolhas, deslizante, edição no lugar, grade, barra de salvar, envio de arquivos |
| `dados` | selo, etiqueta, contador, avatar, cartão e cartão de registro, números e resumo de números, conta em linhas, novidades, progresso por status, lista (linha que abre, com colunas e caixa de marcar), pares, tabela (totais no pé, tom por linha, coluna fixa à esquerda e à direita, grupo, sub-linha e linha que expande), master/detail, quadro, conversa, linha do tempo, calendário, barras |
| `retorno` | giro, ícone do app trabalhando, esqueleto (de lista e de bloco), carga com o brasão, alerta, avisos, vazio, erro de carga |
| `sobreposicoes` | modal com pilha, detalhe, fichas, confirmação, gaveta, menu (com item de marcar), caixa flutuante com campo e lista, dica, busca Ctrl K |
| `casca` | faixa (com controles sob o título e número que abre), tela, trilha, abas (de painel, de rota e soltas), menu lateral, dock, barra do celular, rodapé |
| `home` | a página pública do produto: topo, herói, seção, passos, recursos, perguntas, chamada final; e a moldura das páginas avulsas sem login |
| `marca`, `tema`, `acesso` | brasão e escudo, tema claro e escuro, login |

O visual mora nas classes `db-*` de `src/estilo` sobre os tokens de `tokens.css`; os componentes React só montam essas classes. Nenhum hex fora do `tokens.css` (a exceção é o login, que guarda as cores dele em `acesso.css`).
