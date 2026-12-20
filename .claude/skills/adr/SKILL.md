---
name: adr
description: Registra uma decisão técnica em doc/tecnico/adr/ e muda o documento da regra no mesmo commit. Use quando uma regra, biblioteca ou pasta do projeto muda, ou quando uma trava pedir ADR. Não use para decisão de produto (é /briefing) nem para escolha reversível de uma linha.
argument-hint: "<decisão>"
---

# adr

Decisão: `$ARGUMENTS`

1. Merece ADR? Sim, se alguém daqui a 6 meses perguntaria "por que é assim?". Não? Diga e pare.
2. `node .claude/scripts/skill-ativa.mjs entra adr`. No fim, `sai adr`.
3. Procure em `doc/tecnico/adr/` uma ADR sobre o mesmo assunto. Se esta a muda, vai substituí-la.
4. O dono ainda não decidiu? Apresente 2 ou 3 opções com o custo e a sua recomendação, e espere.
5. `node .claude/skills/adr/scripts/nova-adr.mjs "<Título no presente>" [--substitui=NNNN]`. O script
   numera, copia o modelo e marca a antiga.
6. Preencha as quatro seções, em até uma tela. **Alternativas descartadas** é obrigatória: sem o
   motivo, a discussão volta.
7. Mude o documento de `doc/tecnico/` que a decisão altera. Regra nova fica lá; a ADR guarda o porquê.
8. Pasta nova em `src/`: mude também `pastasSrc` em `.claude/travas/travas.json`, com o padrão mais
   estreito possível.
9. Mostre ao dono. Com o sim, troque `Status: Proposta` por `Status: Aceita`. Depois disso ela não é
   mais editada.
10. Um commit com a ADR, o documento e o código que depende deles.

Escreva em frases afirmativas e datadas pelo contexto, não por opinião: "a lista passou de 2 mil itens"
em vez de "ficou lento".
