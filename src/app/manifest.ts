import type { MetadataRoute } from 'next'

import { semanticColors } from '@/@design-system/tokens/colors'
import { SITE } from '@/constants/site'

// Ícones de instalação (192 e 512 px) entram aqui quando o produto tiver logo (doc/tecnico/lancamento.md).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    lang: 'pt-BR',
    start_url: '/',
    display: 'standalone',
    background_color: semanticColors.surface.DEFAULT.value.base,
    theme_color: semanticColors.surface.sunken.value.base,
  }
}
