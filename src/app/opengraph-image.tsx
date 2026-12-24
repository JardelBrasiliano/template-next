import { ImageResponse } from 'next/og'

import { semanticColors } from '@/@design-system/tokens/colors'
import { SITE } from '@/constants/site'

// Card de compartilhamento gerado no build. Troque por opengraph-image.png (1200 x 630) com a arte
// do produto quando houver (doc/tecnico/lancamento.md).
export const alt = SITE.name
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const brand = semanticColors.brand

export default function OpengraphImage(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        gap: 24,
        background: brand.DEFAULT.value.base,
        color: brand.on.value.base,
      }}
    >
      <div style={{ fontSize: 88, fontWeight: 700 }}>{SITE.name}</div>
      <div style={{ fontSize: 40 }}>{SITE.description}</div>
    </div>,
    size,
  )
}
