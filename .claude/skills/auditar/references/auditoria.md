# Roteiro do PR para a `dev`

Cada spec já foi revisada no fim dela. Aqui entra só o que ficou de fora: ajuste, correção depois da
revisão, commit avulso.

1. Rode o comando do pedido. Ele lista os arquivos e a base. Leia só esses.
2. Separe os arquivos por categoria com `regras-por-categoria.md`, nesta pasta. Leia **só** os documentos
   das categorias que apareceram.
3. Para cada arquivo, leia o diff e, se preciso, o trecho em volta. Cheque só as regras da categoria dele.
   Componente novo ou movido: confira o lugar com `promocao-componente.md`, em `.claude/references/`.
4. Lint, tipos e travas já rodaram: não repita.

Arquivo renomeado ou gerado não é achado. Problema que já existia antes do diff vai numa linha no fim,
fora do veredito.
