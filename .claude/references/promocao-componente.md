# Onde um componente mora

Responda em ordem e pare na primeira que servir.

1. **Uma tela só usa?** `features/<dominio>/<Tela>/_components/<Nome>/`. "Vamos precisar" não conta.
2. **Duas telas do mesmo domínio?** `features/<dominio>/_components/<Nome>/`.
3. **Domínios diferentes, e tem lógica** (chama service, decide navegação)? `components/<Nome>/`.
4. **Domínios diferentes, e é só UI?** `@design-system/<nível>/<Nome>/`, com `DS_REFERENCE.md`.

Ao promover: mova, não copie. Se a diferença entre dois componentes é só conteúdo ou formatação, é um
componente com prop.

| Achado | Severidade |
| --- | --- |
| `@design-system` importando `services/`, `features/`, `components/` ou `next/navigation` | Alto |
| Mesmo componente copiado em duas telas | Médio |
| `_components/` importado por outra tela ou domínio | Médio |
| Componente promovido com um uso só | Médio |
| `DS_REFERENCE.md` sem o componente | Médio |
