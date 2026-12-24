# Entradas de design

O design do dono manda em **aparência**: estrutura, hierarquia, espaço, tipografia, cor e componentes. A
spec manda em **escopo e regra**: texto, número, comportamento e o que existe.

## Guardar, antes das perguntas

1. Imagem ou HTML exportado: `node scripts/design.mjs importar <arquivos>`. Cada tela vira um PNG em
   `doc/produto/design/telas/`.
2. Link de artifact do claude.ai: baixe os arquivos com a ferramenta de artifacts, se ela estiver ligada, e
   importe os HTML. Saiu em branco, ou não há ferramenta? Peça ao dono o HTML exportado ou os prints.
3. Abra uma das imagens para conferir que não saiu em branco. Só uma: as outras, quando a spec pedir.
4. Crie `doc/produto/design/telas.md` com `templates/telas.md`: identidade, casca comum e qual imagem serve
   a qual spec. É o que todo agente lê, então cabe numa página.
5. Diga ao dono quais telas ficaram sem design e pergunte o que fazer com elas.

## Prints

Para cada tela, anote: o que a pessoa faz ali, quais dados aparecem, para onde ela vai. Depois cruze
as telas:

- o mesmo dado tem o mesmo nome e formato em todas?
- todo botão leva a algum lugar que existe?
- faltam o vazio, o erro, o carregamento e o primeiro uso? Quase sempre faltam: pergunte só o que muda
  o comportamento.
- o que está desenhado e não serve à ação principal? Candidato a corte.

Texto de exemplo em print não é regra de negócio. Confirme todo número.

## Figma

Com o MCP do Figma conectado, leia o arquivo: nomes das telas, variáveis de cor, texto e espaço.
Sem ele, peça os prints das telas principais; não tente abrir o link. Exporte cada tela em PNG e importe.

O HTML e o CSS gerados pela ferramenta não são copiados para o código, mas a aparência é: o componente é
escrito no padrão do projeto e fica igual à imagem.

## Concorrentes

Veja no máximo 3. De cada um: o que resolve bem, do que reclamam nas avaliações, quanto custa. Procure
o motivo para alguém trocar. Nome, marca, texto e desenho deles não entram no produto.
