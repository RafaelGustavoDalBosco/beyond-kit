---
paths:
  - "src/sobreposicoes/**"
  - "src/dados/mestre-detalhe.tsx"
  - "src/dados/efeito.tsx"
  - "src/dados/lista.tsx"
  - "src/casca/contexto.tsx"
  - "src/estilo/retorno-sobreposicoes.css"
  - "src/estilo/v11-casca-detalhe.css"
  - "src/estilo/v12-ficha.css"
  - "src/estilo/v18-contexto-efeito.css"
---

# Detalhe, ficha, contexto e efeito

- **Detalhe em modal**: o detalhe de um registro abre no `Detalhe` (`useDetalhe`) ou, quando abre de qualquer tela e tem link, pela `PilhaDeFichas` (`RegistroDeFichas`, `useFichas` do adaptador); o que abre de dentro dele entra na pilha do mesmo modal, nunca num modal por cima. A confirmação é a `Confirmacao`. A ficha grande (a tarefa do hub) usa `forma: "abas"` no registro: modal de 1040px com altura fixa, as ações ao lado do X, a `LinhaDePropriedades` e o `Abas` ocupando o corpo, e só o painel aberto rola; a lista com detalhe dentro de uma aba é o `MestreDetalhe` com `db-md--cheio`. Na ficha, as propriedades vão em campos (`LinhaDePropriedades campos`): rótulo em cima, valor numa caixa com borda que toma o tom do selo, tracejada quando vazia, e o progresso num `Anel` médio no fim; a lista agrupada por área usa o `GrupoRecolhivel` (cartão que recolhe, com anel pequeno e "feitos de total"), nunca a faixa do `GrupoDaLista`; o filtro de poucas opções leva a contagem no `Segmentado` (`contagem` da opção) (KIT-72, 08/12/2026, Rafael). A rolagem de um modal nunca vaza para a página (`overscroll-behavior: contain`, modal nunca mais alto que a tela; KIT-71). No celular (abaixo de 720px) o `Modal` e o `Detalhe` ocupam sempre a tela inteira, sem raio e sem prop; a `Confirmacao` continua pequena no centro (KIT-61, 09/12/2026, Rafael).
- **As cinco peças do Beyond Data** (09/12/2026, Rafael; sem ticket, por decisão dele): o contexto na barra da faixa (`ContextoDaFaixa` com `SeletorDoContexto`, `PassoDePeriodo` e `SinalDoContexto`: de quem é o dado, de quando e se está em dia, à esquerda da barra nos apps de menu lateral), o `CartaoDeEfeito` (o número com sentido próprio, que nunca se soma aos vizinhos), o `DeParaEmCaixas`, a `Cascata` e a `ReguaDeMeses`. Nenhuma leva regra de produto: o rótulo e o sinal dizem o sentido, a cor só acompanha, e a barra é desenho (o número é o valor escrito ao lado).
