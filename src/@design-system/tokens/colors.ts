// Paleta neutra de partida. Troque os valores pelos do produto; os nomes semânticos ficam.
// Cada cor tem versão clara (`base`) e escura (`_dark`), e o tema segue o do sistema.
export const semanticColors = {
  surface: {
    DEFAULT: { value: { base: '#ffffff', _dark: '#17181b' } },
    sunken: { value: { base: '#f5f5f4', _dark: '#0f1012' } },
    muted: { value: { base: '#ececea', _dark: '#222327' } },
  },
  ink: {
    DEFAULT: { value: { base: '#1c1c1e', _dark: '#f2f2f3' } },
    muted: { value: { base: '#5c5c63', _dark: '#a6a6ad' } },
  },
  line: { value: { base: '#d9d9d6', _dark: '#33343a' } },
  brand: {
    DEFAULT: { value: { base: '#2f5bea', _dark: '#7c9bff' } },
    pressed: { value: { base: '#2449c4', _dark: '#a3b9ff' } },
    on: { value: { base: '#ffffff', _dark: '#0f1012' } },
    text: { value: { base: '#2449c4', _dark: '#a3b9ff' } },
  },
  danger: {
    fill: { value: { base: '#c62828', _dark: '#ff8a80' } },
    on: { value: { base: '#ffffff', _dark: '#0f1012' } },
  },
  focus: { value: { base: '#2f5bea', _dark: '#a3b9ff' } },
}
