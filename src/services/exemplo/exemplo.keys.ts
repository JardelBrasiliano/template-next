/** Chaves de cache do domínio `exemplo`. Toda chave sai daqui, nunca escrita à mão na tela. */
export const exemploKeys = {
  all: ['exemplo'] as const,
  lists: () => [...exemploKeys.all, 'list'] as const,
}
