# Critérios para um pacote

| Critério | Bom | Alerta |
| --- | --- | --- |
| Necessidade | resolve algo difícil de acertar (data com fuso, criptografia, acessibilidade) | substitui 30 linhas simples |
| Já temos? | nada no projeto faz isso | outro pacote instalado faz |
| Manutenção | versão nos últimos 12 meses, problemas respondidos | parado, um mantenedor só, `deprecated` |
| Tamanho | pequeno, ou só no servidor ou no build | mais de 30 kB compactado no navegador |
| Licença | MIT, ISC, BSD, Apache-2.0 | GPL, AGPL, sem licença: pare e avise |
| Tipos | próprios | `@types` desatualizado, ou nenhum |
| Dependências | zero ou poucas | dezenas, ou script de instalação |
| Compatível | aceita a versão instalada de React, Next e TypeScript | `peerDependencies` não fecha |
| Saída | dá para trocar mexendo num arquivo | espalha tipos e hooks pelo código todo |

## Segurança

- Confira a grafia: nome parecido com o de um pacote famoso é golpe comum.
- Versão publicada há menos de 24 horas espera. O pnpm já recusa.
- Script de instalação (`postinstall`) só roda se entrar em `allowBuilds`, no `pnpm-workspace.yaml`.
  Pergunte ao dono, com o motivo.

## Decisão

- Um alerta em licença ou segurança derruba o pacote.
- Dois alertas nos outros: recomende a alternativa.
- Pacote de build ou teste tolera mais tamanho; nunca menos manutenção.
- Se entrar, embrulhe num arquivo só (`utils/` ou `services/`), para a troca ser barata.
