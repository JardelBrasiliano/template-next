# Exemplos de commit

## Bons

```
feat(pedidos): adiciona filtro por situação
fix(login): mantém o e-mail digitado quando a senha falha
refactor(services): move a ordenação da tela para o service
docs(specs): adiciona spec 004
```

Com corpo, quando o porquê não está no diff:

```
fix(pedidos): invalida o total depois de cancelar

O painel mostrava o total antigo por até 30 segundos.
```

## Ruins

| Ruim | Por quê | Melhor |
| --- | --- | --- |
| `chore: ajustes` | não diz nada | o que foi ajustado, com o tipo certo |
| `feat: filtro` | falta o verbo | `feat(pedidos): adiciona filtro por situação` |
| `fix: corrige bug no componente Button.tsx` | descreve o arquivo, não o efeito | `fix(design-system): evita envio duplo no botão` |
| `feat: adiciona login e corrige o rodapé` | são duas mudanças | dois commits |

## Quebra de contrato

```
refactor(services)!: devolve a data como string ISO

BREAKING CHANGE: getOrders devolvia Date em createdAt. Quem formata a data precisa converter.
```

## Diff misturado

> O stage tem duas mudanças sem relação. Sugiro:
> 1. `src/features/pedidos/**`: `feat(pedidos): adiciona filtro por situação`
> 2. `src/components/ErrorScreen/**`: `fix(components): anuncia o erro ao leitor de tela`
