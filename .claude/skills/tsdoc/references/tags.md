# Tags

| Tag | Use quando | Cuidado |
| --- | --- | --- |
| `@param nome - texto` | o nome não explica a origem, a unidade ou o formato | não repita o tipo |
| `@returns` | o retorno tem caso especial (`null`, ordem, unidade) | "Retorna o valor" é ruído |
| `@throws` | quem chama deve tratar o erro | diga a classe e quando |
| `@remarks` | há armadilha ou contexto | não aparece no autocomplete, só no hover |
| `@example` | o uso não é óbvio | num bloco ` ```tsx `, e tem de compilar |
| `@deprecated` | existe substituto | diga qual; o editor risca o nome |
| `@defaultValue` | constante ou campo de configuração | em prop, escreva "Padrão: `x`" no texto, que o hover mostra |
| `@typeParam T - texto` | o genérico tem restrição de sentido | pule quando `T` é evidente |
| `{@link Nome}` | outro símbolo completa este | o nome precisa estar importado ou no arquivo |
| `@see` | há um documento | use caminho do repositório |

`@type`, `@function`, `@author` e `@date` não entram: o TypeScript e o git já dizem.
