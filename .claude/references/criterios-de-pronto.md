# Critérios de pronto

Uma tarefa ou spec está pronta quando:

1. `pnpm lint`, `pnpm typecheck` e `pnpm test` passam. Na última spec, `pnpm build` também.
2. Cada critério de aceite da spec tem um teste que falharia sem o código.
3. Vazio, erro e carregamento aparecem, e o erro diz o que fazer.
4. Símbolo exportado novo ou alterado tem TSDoc.
5. Componente do design system mudou: `DS_REFERENCE.md` mudou junto.
6. Nenhum `TODO`, código comentado ou `console.log` ficou.
7. `PROGRESS.md` diz o que foi entregue e qual é o próximo passo.
8. A spec está `concluída` (por `marcar-status.mjs`).
<!-- modulo:supabase -->
9. Mexeu no banco: `database.types.ts` regerado, RLS e teste pgTAP no mesmo commit.
<!-- /modulo:supabase -->

Não rodou? Diga que não rodou e por quê. "Deve funcionar" não é pronto.
