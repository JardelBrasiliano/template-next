# Checklist de revisão

**Tipagem**
- [ ] Sem `any`, sem `as` que esconda dúvida. `!` só onde o motivo é óbvio na linha de cima.
- [ ] Estado impossível não se representa: união em vez de três booleanos.
- [ ] Dado de fora (rede, formulário, URL, `localStorage`) passa por schema.

**Erros**
- [ ] Nenhum `catch` vazio sem comentário que o justifique.
- [ ] Falha não vira lista vazia nem zero.
- [ ] A mensagem diz o que fazer. O detalhe técnico vai para o log, não para a tela.

**Acessibilidade**
- [ ] Elemento certo: `button` para ação, `a` para navegação.
- [ ] Campo com rótulo, erro ligado ao campo, foco visível.
- [ ] Mudança que a pessoa não causou é anunciada (`role="status"`, `role="alert"`).
- [ ] Funciona só com o teclado.

**Performance** (só o que se mede ou é evidente)
- [ ] Buscas independentes em paralelo. Nenhuma busca dentro de laço.
- [ ] `'use client'` no nível mais baixo.
- [ ] `useMemo` e `useCallback` só com motivo: sem ele, são ruído.
- [ ] `useEffect` não copia prop para estado nem calcula o que dá para calcular no render.

**Segurança**
- [ ] Nenhum segredo, e nenhum dado pessoal em log ou URL.
- [ ] Autorização no servidor ou no banco, não só na tela.
- [ ] Nada de `dangerouslySetInnerHTML` com texto de fora.
- [ ] Redirecionamento para endereço vindo da URL é conferido.

**Testes**
- [ ] Cobre o que quebra em silêncio, e falharia sem o código.
- [ ] Testa comportamento, não implementação.

**Leitura**
- [ ] O nome diz o que é. Função faz uma coisa.
- [ ] Comentário explica o porquê; o quê já está no código.
- [ ] Nada é genérico para um uso só.
