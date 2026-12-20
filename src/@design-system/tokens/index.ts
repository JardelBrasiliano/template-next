import { semanticColors } from './colors'
import { radii, sizes, spacing } from './spacing'
import { fonts } from './typography'

// modulo:responsivo
export { breakpoints } from './spacing'
// /modulo:responsivo
export { textStyles } from './typography'

export const tokens = { fonts, spacing, radii, sizes }

export const semanticTokens = { colors: semanticColors }
