---
name: revisar-codigo
description: Revisão profunda de um arquivo por vez, com relatório e o porquê de cada achado. Use quando pedirem para revisar ou melhorar um arquivo específico. Não use para o diff inteiro da branch (é /auditar) nem para escrever funcionalidade.
argument-hint: "<arquivo>"
context: fork
agent: revisor
background: false
model: opus
---

# revisar-codigo

Arquivo: `$ARGUMENTS`. Zero ou mais de um? Peça um só.

## Análise (esta skill)

1. Leia o arquivo inteiro, o teste dele e os vizinhos que ele importa. Num service, leia o domínio.
2. Procure quem o usa: o contrato público importa mais que o interior.
3. Percorra `references/checklist.md`. Leia o documento de `doc/tecnico/` da pasta dele, e só esse.
4. Confirme cada achado no código. Suspeita sem prova não é achado.
5. Responda:
   - **O que está bom**, em até 2 linhas, só se for útil para repetir em outro lugar.
   - **Achados**, no formato de `.claude/references/formato-relatorio.md`.
   - **Por quê**: o conceito por trás do achado mais importante, em até 5 linhas.
   - **Correções propostas**, numeradas, com o tamanho de cada uma.

Não edite nada aqui.

## Correção (na conversa principal)

1. Pergunte quais números aplicar. Muda contrato público? Comece com um **ALERTA** e a lista de quem
   quebra.
2. Só com o sim: aplique, rode o teste do arquivo, `pnpm lint` e `pnpm typecheck`.
3. Não há teste para o trecho que vai mudar? Escreva-o antes da correção.

A regra de `doc/tecnico/` parece errada? Diga, e sugira `/adr`. Não dobre a regra no código.
