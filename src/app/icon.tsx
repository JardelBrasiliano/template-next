import { ImageResponse } from 'next/og'

import { semanticColors } from '@/@design-system/tokens/colors'
import { SITE } from '@/constants/site'

// Favicon provisório com a inicial do nome. Troque por icon.png e apple-icon.png com o logo
// (doc/tecnico/lancamento.md).
export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

const brand = semanticColors.brand
const initial = /[a-z0-9]/i.exec(SITE.name)?.[0]?.toUpperCase() ?? '?'

export default function Icon(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 6,
        fontSize: 22,
        fontWeight: 700,
        background: brand.DEFAULT.value.base,
        color: brand.on.value.base,
      }}
    >
      {initial}
    </div>,
    size,
  )
}
