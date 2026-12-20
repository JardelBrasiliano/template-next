// Escala de 4px: o nome é o múltiplo de 4.
export const spacing = {
  '0': { value: '0' },
  '1': { value: '4px' },
  '2': { value: '8px' },
  '3': { value: '12px' },
  '4': { value: '16px' },
  '6': { value: '24px' },
  '8': { value: '32px' },
  '12': { value: '48px' },
}

export const radii = {
  control: { value: '8px' },
  card: { value: '12px' },
  full: { value: '9999px' },
}

// `touch` é o alvo de toque mínimo de qualquer controle. `content` é a largura máxima do conteúdo.
export const sizes = {
  touch: { value: '48px' },
  control: { value: '48px' },
  content: { value: '1120px' },
}

// modulo:responsivo
// Mobile-first: o estilo base é o do celular, e cada breakpoint acrescenta a partir dessa largura.
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
}
// /modulo:responsivo
