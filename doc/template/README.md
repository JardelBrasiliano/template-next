# Versões do template

O projeto guarda em `.projeto.json` de onde veio o template e em que versão nasceu:

```json
"template": { "origem": "dono/repo", "versao": "1.0.1" }
```

## Atualizar o projeto

1. Numa branch a partir da `dev`: `git switch -c chore/atualiza-template`.
2. `pnpm template:atualizar --dry-run` mostra o que vai mudar. Sem número, vai para a última versão.
3. `pnpm template:atualizar [X.Y.Z]` aplica. Não faz commit nem push.
4. Resolva os conflitos (procure `<<<<<<<`), aplique à mão o que o relatório lista do `package.json`
   e rode `pnpm install`, `pnpm lint`, `pnpm typecheck` e `pnpm test`.
5. Commit: `chore: atualiza o template para X.Y.Z`. As travas aceitam a mudança em `doc/tecnico/`
   sem ADR, porque a versão em `.projeto.json` mudou junto e o registro é o `CHANGELOG.md`.

Cada arquivo segue o grupo dele em `manifesto.json`:

| Grupo | Na atualização |
| --- | --- |
| `template` | Não mudou no projeto: troca pelo novo. Mudou nos dois: merge de 3 vias, com marcador se conflitar |
| `semente` | Não mudou no projeto: troca pelo novo, ou apaga se o template apagou. Mudou no projeto: fica o seu, e o relatório avisa |
| `relatorio` | A diferença é listada para aplicar à mão (`package.json`, lockfile) |
| `projeto` | Nada muda. Vale também para o que não tem regra |

O merge compara três versões: a do template em que o projeto está, a sua e a nova. Por isso a
versão em `.projeto.json` importa. Projeto criado antes da 1.0.0 não tem esse campo: rode com
`--base=<commit do template em que nasceu>` e `--origem=<dono/repo>`, usando o script de um clone do
template.

O atualizador baixa a versão nova e roda o código **dela**, para valerem as migrações que vieram
depois. Módulo desligado no projeto não volta: as duas versões passam antes pelo `configurar.mjs`
com o nome e os módulos do projeto.

No fim, o atualizador procura duas páginas para a mesma rota em `src/app`, porque o Next não compila
assim. Acontece quando o template muda de lugar uma página que você alterou. O relatório mostra
`CONFLITO` com os dois arquivos: junte o que interessa num só e apague o outro.

## Push

O hook `pre-push` recusa push do projeto para o endereço em `template.origem`. Isso cobre o projeto
clonado direto do template, sem `gh repo create --template`, em que o `origin` continua sendo o
template. O hook não roda com `git push --no-verify`. A barreira que não se pula fica no GitHub:
um ruleset no repositório do template que exija PR na `main` e na `dev`, sem lista de exceção.

## Lançar uma versão do template

1. Arquivo novo entra com regra em `manifesto.json`. A trava `check-manifesto` recusa sem ela.
2. Passo que a troca de arquivos não resolve, como mover pasta, entra em `MIGRACOES`, em
   `scripts/atualizar-template.mjs`, com a versão em que passa a valer.
3. No CHANGELOG, troque `Não lançado` pelo número e pela data e abra outra `Não lançado` vazia.
4. Troque `template.versao` em `.projeto.json` pelo mesmo número.
5. PR da `dev` para a `main` e, no commit da `main`, a tag `vX.Y.Z`. A tag e o push são do dono.

A `main` só recebe versão lançada: o projeto criado com `gh repo create --template` sai dela, e a
versão em `.projeto.json` precisa ser a do código.
