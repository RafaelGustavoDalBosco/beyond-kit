# @dalbosco/kit

## Tickets no hub

Sigla no hub: **KIT**.

## Quem adota

Adotam: dalbosco-systems (hub), beyond-payments e beyond-rewards (só o `portal/`). Ficam fora: Dor3D, beyond-archflow, beyond-metric, o beyond-data (Data e Fiscal), que tem UI própria e nunca é migrado para o kit, e o ethos-integra, que desde 02/12/2026 tem o kit dele em `frontend/src/kit` (nasceu da v0.24.0), não acompanha as versões nem manda candidatos (ETH-26, DBS-3).

Quem edita o kit e solta versão é a sessão do kit ou a do hub. A sessão de outro projeto só registra candidato ou problema: como subtarefa do ticket de candidatos aberto no projeto KIT, e só sem ticket de candidatos aberto ela cria um (01/12/2026, Rafael).

## Desenho

- **Fonte de verdade**: a UI tonal do Beyond Data (`C:\Projetos\beyond-data\frontend\src`), só para leitura: os valores em `estilo/tokens.css`, o visual em `estilo/componentes.css` e `estilo/publico.css`, as fontes em `fontes/`, a casca em `componentes/casca/` e os componentes em `componentes/ui/`. O kit nunca muda o beyond-data.
- **O kit é o pai**: tokens, casca e componentes são iguais em todo produto. O produto liga a camada dele com `data-produto` no `<html>`, no CSS do próprio repositório, e só troca a marca (`--marca`, `--marca-sobre`) e os tons de dado (séries, a cor de um cadastro), além de acrescentar os componentes de domínio. Nenhum produto troca o azul de ação, os tons de sentido, o foco nem as superfícies. Exceção: a loja no portal do Beyond Rewards troca a família `--acao*`. A troca de token vai no `<html>`, nunca num invólucro: modal, toast, menus, dica e paleta abrem em portal no `<body>` e só herdam o que está no `<html>` (KIT-23).
- **Nomes genéricos**: o `tokens.css` do kit tem os valores do Beyond Data com nomes sem domínio; a atualização passa por esta tabela, nunca por cópia.
  - `efeito-reduz` é `positivo` (entrou, deu certo, ganho);
  - `efeito-credito` é `destaque` (o segundo realce, que não é ação);
  - `efeito-risco` é `atencao` (risco, vencido, atrasado, pede olho);
  - cada tom tem o `-fundo` (o selo), o `-bloco` (o fundo tingido do bloco) e o `-forte` (o texto sobre o bloco);
  - `erro` é só falha de sistema e ação sem volta;
  - os estados de um registro, com os sinais ○ ◔ → ◑ ● ✕ ?, são `estado-aberto`, `estado-marcado`, `estado-andamento`, `estado-aplicado`, `estado-concluido`, `estado-erro`, `estado-cancelado` e `estado-conferir`;
  - `tributo-*` é `serie-1` a `serie-5`.
- **Nada fiscal no kit**: regra de domínio ("nada se soma entre efeitos", a fonte de cada número, "sem vencimento") mora no produto. O kit leva só a estimativa (≈, pontilhada) e o "sem dado" no lugar de zero. A particularidade de um produto (qual estado é "Vencida", "Baixa confiança") o projeto monta sobre os tokens; candidato ao kit só entra se servir a mais de um produto.
- **Sentido**: azul só para interação (ação, seleção, foco); a cor carrega o sentido em blocos tingidos, sempre com texto, sinal ou ícone; vermelho só para erro e ação sem volta. O produto diz o que o valor significa; o kit só apresenta.
- **Superfície e vidro**: chão azul-acinzentado, superfícies brancas de canto grande, sem borda e sem sombra. Vidro (`--material-*`, `--desfoque-*`) só em menus, alertas, toast, véu, barra do lote, pé do modal e barra do celular; nunca no cabeçalho nem na lateral.
- **Casca**: a lateral é presa à borda, opaca e tingida, com o item marcado em azul cheio; o cabeçalho fica no chão, sem vidro nem fio. A outra casca é o `Dock` (04/12/2026, KIT-46, Rafael; vindo do hub): a pílula escura do painel flutuando embaixo e no meio, em toda largura, com o Mais abrindo o menu inteiro; quem usa o dock não usa a lateral nem a barra do celular, e o `main` recua só do cabeçalho e do dock. As medidas moram no `tokens.css` e as constantes exportadas (`ALTURA_DO_CABECALHO`, `LARGURA_DO_MENU`, `LARGURA_DO_MENU_RECOLHIDO`) acompanham.
- **Detalhe em modal**: o detalhe de um registro abre em modal centralizado, nunca em painel lateral; o que abre de dentro dele entra na pilha do mesmo modal (voltar e trilha no cabeçalho), nunca num modal por cima. A confirmação é o alerta. O modal de formulário fecha ao clicar fora.
- **Telas sem login**: todo login leva o brasão. O login de todo produto (e o esqueci e o redefinir a senha, com o `EsqueciASenha` e o `RedefinirASenha` dentro dela) é a `MolduraDoCartao` (`acesso/cartao.tsx`, desenho no fim do `publico.css`; KIT-23, 01/12/2026): um cartão só no meio do degradê saturado do `--acao`, com o clarão atrás e os arcos no canto de cima à direita que crescem com a tela; embaixo do cartão, o brasão inteiro, o fio dourado, "Um produto da Dal Bosco Systems" e a versão. O formulário é o `EntrarNoCartao`: arrastar até 92% do curso, tocar na cápsula e o Enter enviam o mesmo formulário (mesma validação, mesma trava de envio duplicado); "Acesso confirmado" e o ✓ só depois de `aoEntrar` resolver, e `aoConfirmar` 0,9 s depois. Invariantes: o clique que sobra de um arraste é ignorado por janela de tempo (350 ms), nunca por marca armada (senão o Enter seguinte é engolido); o arraste parte de onde o círculo está na tela, sem saltar para o dedo. O produto troca só a marca, o título, a frase, a versão, os links e a família `--acao`; as mensagens de erro ficam no `aoEntrar` dele. Com a `arte` (ARQBOR-26, 01/12/2026), a partir de 1024px a arte do produto vai colada à esquerda do cartão, os dois num bloco só (`.mc-bloco`) no meio do fundo claro (KIT-41, 01/12/2026, Rafael; substitui a arte na altura da tela): a arte com a altura do bloco (560px, ou a do cartão se ele passar) e a largura pela proporção dela, encostada embaixo, com a cor da arte, que o produto passa em `fundo`, completando o alto; o cartão sem a marca e com o conteúdo no meio da altura; abaixo disso, só o cartão com a marca. O hub segue o mesmo login com o `painel` (KIT-40, 01/12/2026): um ReactNode no lugar da arte, com a mesma largura e as mesmas regras, que traz o brasão, o nome e o próprio fundo; com ele, embaixo do cartão fica só a versão. A `MolduraPublica` continua no kit para quem ainda não trocou. O `RodapePublico` é só da home: nas telas sem login ele repete o brasão (KIT-34).
- **Tema**: claro e escuro, pelo `data-tema` no `<html>`; nenhuma classe `dark:`. Sem escolha salva, o app abre no claro e nunca segue o tema do sistema.
- **Fonte**: a Manrope, hospedada em `src/fontes` com o `OFL-Manrope.txt`; a Onest só como reserva dos sinais. Texto nunca abaixo de 12px.
- **Valores só por token**: nenhum hex fora do `tokens.css` (o ouro do brasão e o painel de TV ficam no `kit.css`); movimento só por `--dur-*` e `--curva*`. Fora do CSS (favicon, theme-color, manifesto) o azul é o `#1D4ED8`.
- **Hub**: a marca DBS em grafite e, no login, a `MolduraDoCartao` com o brasão no `painel`.

## Versão

Uma linha de versão só: o projeto sempre sobe para a tag mais nova. Toda tag sai com o Release no GitHub (o que muda para quem usa e o comando do bump). Antes de cada tag, `npm run tipos` limpo. O que só acrescenta sobe o patch ou o minor; o que muda a tela de quem já usa sobe o minor e vai dito no Release; a troca do desenho inteiro sobe a versão maior.

O Release sai do workflow `release.yml` no push da tag: confere o `package.json` com a tag, roda o `npm run tipos` e cria o Release com a mensagem da tag anotada (`git tag -a vX.Y.Z -m "notas"`), então a tag nasce anotada e com as notas. O `package-lock.json` vai para o git (o `npm ci` do workflow precisa dele). O `@tanstack/react-table` é peer obrigatório, não opcional: a `Tabela` está no índice e todo app que adota a usa pela raiz (04/12/2026, KIT-53).

Tag publicada nunca se apaga nem se move, nem quando o histórico é refeito: projeto fixado nela quebra no `npm install` com 404 (KIT-11). Projeto parado numa tag antiga segue funcionando até o card "Atualizar o kit" dele.
