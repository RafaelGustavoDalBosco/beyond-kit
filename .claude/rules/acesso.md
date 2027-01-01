---
paths:
  - "src/acesso/**"
  - "src/acoes/**"
  - "src/marca/**"
  - "src/estilo/acesso.css"
  - "src/estilo/kit1-acesso.css"
  - "src/estilo/icone-e-deslizes.css"
---

# Login, deslizes e ícone vivo

- **Login**: o mesmo modelo em todo produto (a arte do produto à esquerda, o cartão com "Deslize para entrar" à direita, pela `MolduraDoCartao` e o `EntrarNoCartao`); muda só a arte e as cores do produto. Por cookie httpOnly: o kit nunca guarda nem lê token. Invariantes do arraste: arrastar até 92% do curso, tocar na cápsula e o Enter enviam o mesmo formulário; o clique que sobra de um arraste é ignorado por janela de tempo (350 ms), nunca por marca armada; o arraste parte de onde o círculo está, sem saltar para o dedo. O deslize do login é o `DeslizeDeEntrar` (a pílula elástica), e a frase da recusa aparece só no trilho dele, nunca num aviso acima dos campos (a ação da recusa fica embaixo do deslize; 09/12/2026, Rafael); o de assinar é o `DeslizeDeAssinar` (a caneta na linha), que só aceita o gesto de uma pessoa (isTrusted do começo ao fim, 94%, setas e End; nunca clique nem Enter). No Enviando dos dois deslizes o padrão é o ícone do produto vivo no lugar do giro: todo app passa o `icone` (o SVG do ícone dele com as partes marcadas) ao `EntrarNoCartao`/`DeslizeDeEntrar` e ao `DeslizeDeAssinar`; o giro fica só para quem ainda não tem o SVG (09/12/2026, Rafael). O app põe o SVG uma vez na raiz, no `ProvedorDoIconeDoApp`: o `Botao` em `carregando`, o `Recarregando`, a `CargaDoBrasao` e os deslizes leem dali (09/12/2026, Rafael). Onde o sistema trabalha pelo usuário, o giro dá lugar ao `IconeDoApp`: o produto marca as partes do SVG (`data-parte="barra"` ou `"visto"`) e o kit as anima (KIT-62, 08/12/2026, Rafael).
