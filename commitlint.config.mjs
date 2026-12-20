// Conventional Commits com assunto em português. A regra padrão de caixa (subject-case) assume
// inglês e recusaria "adiciona X" ou "corrige Y", por isso fica desligada.
const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'subject-case': [0],
    'header-max-length': [2, 'always', 72],
  },
}

export default config
