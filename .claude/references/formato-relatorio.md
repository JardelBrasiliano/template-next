# Formato de relatório

Usado por `auditar`, `revisar-codigo` e o agente `revisor`.

```markdown
## Crítico
- `arquivo:linha`: regra violada (documento de origem). Correção: ...
## Alto
## Médio
## Baixo

**APROVADO | ATENÇÃO | BLOQUEADO**
```

Um achado aparece uma vez só. Seção vazia é omitida. A última linha é o veredito.

| Severidade | Quando | Exemplos |
| --- | --- | --- |
| Crítico | dado errado, vazado ou perdido, sem sintoma na tela | segredo no navegador; cálculo duplicado; tabela aberta |
| Alto | critério de aceite não atendido, ou fluxo quebrado | erro que apaga o formulário; botão que envia duas vezes |
| Médio | regra de `doc/tecnico/` violada, mas a tela funciona | falta `Empty.tsx`; tela importando arquivo interno do service |
| Baixo | nome, estilo, TSDoc | booleano sem `is`; símbolo exportado sem TSDoc |

Na dúvida entre dois níveis: alguém perceberia olhando a tela? Se não, suba um nível.

- **BLOQUEADO:** há Crítico ou Alto.
- **ATENÇÃO:** há só Médio ou Baixo.
- **APROVADO:** nenhum achado.

Só relate o que você confirmou no código. Suspeita sem prova vai numa linha final, "A conferir".
