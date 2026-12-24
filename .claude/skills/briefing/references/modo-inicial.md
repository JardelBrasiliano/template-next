# Modo inicial: produto novo

Até 3 rodadas. Encerre antes se a rodada já estiver respondida pela descrição do dono.

## Rodada 1: produto

Fecha: o objetivo do projeto, que vem primeiro porque muda as outras perguntas; o problema e quem o tem,
como resolvem hoje, a proposta de valor e a ação principal.

Só avance quando você conseguir completar sem inventar: "**[público]** hoje resolve **[problema]** com
**[alternativa]**; com o produto, passa a **[resultado]**, e isso acontece quando ela **[ação principal]**."
Em aprendizado, o público pode ser quem avalia, e o problema, o que o dono quer praticar.

## Rodada 2: escopo

Fecha: o que a pessoa faz no primeiro uso, o que fica fora, as regras de negócio com valores exatos.
Apresente o seu corte do MVP como recomendação, não como pergunta aberta.

## Rodada 3: técnica

Fecha os módulos: precisa guardar dado de contas diferentes ou ter login? Abre em celular e em
computador? Há integração externa, com qual custo? Que dado pessoal guarda, e por quanto tempo? Teste
no navegador vale a pena já no MVP?

Escreva as respostas na seção "Módulos" do `mvp.md`: é dela que o `/configurar` lê.

## O que gravar, depois da aprovação

| Arquivo | Modelo |
| --- | --- |
| `doc/produto/produto.md` | `templates/produto.md` |
| `doc/produto/mvp.md` | `templates/mvp.md` |
| `doc/produto/prompt-mvp.md` | `templates/prompt-mvp.md`: os cuidados que o `/implementar mvp` lê sozinho |
| `doc/produto/design/telas.md` | `templates/telas.md`, se há design |
| `doc/produto/decisoes.md` | `templates/decisoes.md`, com a linha do briefing inicial |
| `doc/produto/roadmap/README.md` | `templates/roadmap-README.md` |
| `doc/produto/roadmap/NN-nome.md` | `templates/item-roadmap.md`, um por funcionalidade adiada |
| `doc/specs/NNN-nome/spec.md` | criada por `nova-spec.mjs`, até 5 |

Apague `doc/produto/.gitkeep`. O `README.md` da raiz ganha, abaixo do título, a frase da visão.
