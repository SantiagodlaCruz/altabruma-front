export interface RgbTriplet {
  r: number
  g: number
  b: number
}

/**
 * Tokens tipados de tema para consumidores JS/TS (Canvas, gráficas, SVGs programáticos).
 * Mantener sincronizado con app/assets/css/theme.css.
 */
export const ALTABRUMA_THEME = {
  name: 'altabruma-dark',
  hex: {
    obsidian: '#171617',
    gold: '#D0AC54',
    goldLight: '#DFBE6B',
    goldDark: '#B1934A',
    silver: '#C8C6C5',
    silverMuted: '#AEABAB',
    onSurface: '#EAE8E7',
    surfaceLowest: '#100F10',
    surfaceLow: '#1E1D1E',
    surfaceContainer: '#252425',
    surfaceHigh: '#2D2C2D',
    surfaceHighest: '#363436',
    outline: '#8A8787',
    outlineVariant: '#4E4C4E',
    error: '#F87171',
    success: '#10B981',
  },
  rgb: {
    obsidian: { r: 23, g: 22, b: 23 },
    gold: { r: 208, g: 172, b: 84 },
    goldLight: { r: 223, g: 190, b: 107 },
    goldDark: { r: 177, g: 147, b: 74 },
    silver: { r: 200, g: 198, b: 197 },
    silverMuted: { r: 174, g: 171, b: 171 },
    onSurface: { r: 234, g: 232, b: 231 },
  },
  /** Paleta etérea para el efecto de vapor de café en CoffeeSteamCanvas */
  steamPalette: [
    { r: 208, g: 172, b: 84 },  // Oro Altabruma (#D0AC54)
    { r: 223, g: 190, b: 107 }, // Oro claro (#DFBE6B)
    { r: 177, g: 147, b: 74 },  // Oro sombreado (#B1934A)
    { r: 200, g: 198, b: 197 }, // Plata bruma (#C8C6C5)
    { r: 234, g: 232, b: 231 }, // Vapor claro (#EAE8E7)
  ] satisfies RgbTriplet[],
} as const
