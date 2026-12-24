// Lê doc/template/manifesto.json: quem é dono de cada arquivo na atualização do template. Sem disco:
// quem chama passa o texto do manifesto.

/** Caminho do manifesto, relativo à raiz. */
export const MANIFESTO = 'doc/template/manifesto.json'

/** @typedef {'template' | 'semente' | 'relatorio' | 'projeto'} Grupo */

/**
 * Glob simples para regex: `**` casa qualquer coisa, `*` casa dentro de uma pasta.
 * @param {string} padrao
 */
export function paraRegex(padrao) {
  const corpo = padrao
    .split('**')
    .map((parte) =>
      parte
        .split('*')
        .map((pedaco) => pedaco.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
        .join('[^/]*'),
    )
    .join('.*')
  return new RegExp(`^${corpo}$`)
}

/**
 * As regras do manifesto, na ordem, já com a regex.
 * @param {string} texto conteúdo de manifesto.json
 * @returns {{ grupo: Grupo, padrao: string, regex: RegExp }[]}
 */
export function lerManifesto(texto) {
  const { regras } = JSON.parse(texto)
  return regras.map((/** @type {[Grupo, string]} */ [grupo, padrao]) => ({
    grupo,
    padrao,
    regex: paraRegex(padrao),
  }))
}

/**
 * O grupo do arquivo: a primeira regra que casa. `null` quando nenhuma casa; na atualização, isso
 * vale como `projeto`.
 * @param {ReturnType<typeof lerManifesto>} regras
 * @param {string} rel
 * @returns {Grupo | null}
 */
export function classificar(regras, rel) {
  return regras.find(({ regex }) => regex.test(rel))?.grupo ?? null
}
