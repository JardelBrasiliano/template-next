import * as v from 'valibot'

/**
 * Formato de um item de exemplo, conferido em toda resposta do service.
 *
 * @remarks
 * O tipo de domínio é inferido deste schema, nunca escrito à mão. Data trafega como `string` ISO,
 * porque `Date` não sobrevive à hidratação do cache.
 */
export const ExemploItemSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1)),
  title: v.pipe(v.string(), v.minLength(1)),
  createdAt: v.pipe(v.string(), v.isoTimestamp()),
})

/** Item de exemplo, como a tela recebe. */
export type ExemploItem = v.InferOutput<typeof ExemploItemSchema>

/** Lista de itens de exemplo. */
export const ExemploListSchema = v.array(ExemploItemSchema)
