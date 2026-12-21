# 0001. Confere a tela pronta com o design no navegador

- Status: Aceita
- Data: 2026-12-20

## Contexto

No primeiro projeto feito com o template, o design entregue no briefing não foi guardado. O plano e o
código nasceram sem ver as telas, e o resultado saiu com outro visual. Ninguém comparou os dois antes do
fim.

## Decisão

O design fica em `doc/produto/design/`, uma imagem por tela, ligada às specs. `scripts/design.mjs` importa o
design e fotografa o app, e o `revisor` compara as duas imagens. O dono aprova a primeira tela.

Para isso, `@playwright/test` entra na base do projeto, como dependência de desenvolvimento. O script usa o
Chrome da máquina e só recorre ao Chromium do Playwright se ele não existir.

## Consequências

- O design é comparável desde o briefing, antes de o módulo `e2e` ser decidido.
- O módulo `e2e` passa a trazer só a configuração, o teste de fumaça e o workflow.
- Imagens entram no git. HTML exportado não entra: tem megabytes e a IA não o lê.

## Alternativas descartadas

- **Só guardar as imagens, sem comparar:** é barato, mas o desvio só aparece quando o dono abre o app.
- **Chrome pela linha de comando:** sem dependência, mas não entra em tela com login nem separa os quadros de
  um canvas.
- **Copiar o HTML da ferramenta:** traz estilo solto, fora dos tokens e dos componentes.
