# Conferência visual

Compara a tela pronta com o design guardado no `/briefing`. Vale para spec com "Telas de referência".

1. App no ar: `pnpm dev` em segundo plano, se `http://localhost:3000` não responde.
2. Fotografe as rotas da spec, nas larguras das imagens do design:
   `node scripts/design.mjs foto /rota --largura=1280`. Tela com login:
   `FOTO_EMAIL=... FOTO_SENHA=... node scripts/design.mjs foto /rota --entrar=/entrar`, com conta de teste
   local, nunca a real. A tela precisa de dado para parecer com o design: cadastre alguns de teste.
3. Passe ao `revisor` os pares, um por linha: `foto -> imagem do design`. No máximo 4 pares, os mais
   diferentes entre si. Não abra as imagens você mesmo.

## Primeira tela do projeto

`doc/produto/design/telas.md` diz `Visual aprovado: não`? Antes do `revisor`:

1. Mostre ao dono o caminho das fotos e o endereço para abrir, e pergunte se o visual está certo.
2. Não está: corrija o que ele apontar (conta como volta de correção) e fotografe de novo.
3. Está: troque a linha por `Visual aprovado: AAAA-MM-DD` e faça o commit junto.

As próximas telas repetem essa base, e errar aqui é errar em todas. Depois de aprovado, não pare mais por
isso.

## Não deu para fotografar?

Diga o motivo no relatório e peça ao dono para olhar a tela. Não marque como conferido.
