---
name: tsdoc
description: Escreve TSDoc em português para o tooltip do editor. Use ao criar ou alterar função, hook, componente, tipo ou interface exportados em src/, no mesmo edit do código. Não use em teste, script, configuração, código gerado nem para documentar arquivo que a tarefa não toca.
---

# tsdoc

Quem lê está em outro arquivo, com o mouse em cima do nome. Escreva para essa pessoa.

## Roteiro

1. Documente só o símbolo exportado que você criou ou alterou. Sem retrofit do resto do arquivo.
2. Pergunte: o que quem usa precisa saber e não deduz do nome e do tipo? Se a resposta é nada, uma
   frase basta.
3. Primeira frase: verbo no presente, 3ª pessoa, sem repetir o nome nem dizer "função" ou "componente".
   É a única que aparece no autocomplete.
4. Armadilha (ordem, efeito colateral, valor vazio, Provider) vai em `@remarks`. É a parte mais
   valiosa.
5. Em dúvida sobre uma tag, leia `references/tags.md`. Para um modelo pronto, `references/exemplos.md`.

## Regras

- Prop se documenta na interface de Props, campo a campo. `@param props.x` não aparece em lugar nenhum.
- `@param` diz significado e origem, nunca o tipo.
- `@example` com uso real do projeto. Não há uso ainda? Um exemplo mínimo que compila.
- `page.tsx`, `layout.tsx` e afins: só se houver armadilha.
- Sem travessão, emoji ou enfeite: corte "basicamente", "robusto", "facilmente", "é importante notar".
- Uma frase, uma ideia. Dá para cortar a palavra? Corte.
