import type { Config } from 'tailwindcss'

/** Helper para conectar tokens CSS en formato RGB triplet con modificadores de opacidad de Tailwind */
const withOpacity = (variableName: string) => `rgb(var(${variableName}) / <alpha-value>)`

export default <Partial<Config>>{
  darkMode: 'class',
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './components/**/*.{vue,js,ts,jsx,tsx}',
    './layouts/**/*.{vue,js,ts,jsx,tsx}',
    './pages/**/*.{vue,js,ts,jsx,tsx}',
    './plugins/**/*.{vue,js,ts}',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        // 1. Anclas de Marca (desde app/assets/css/theme.css)
        'brand-obsidian': withOpacity('--color-brand-obsidian'),
        'brand-gold': withOpacity('--color-brand-gold'),
        'brand-gold-light': withOpacity('--color-brand-gold-light'),
        'brand-gold-dark': withOpacity('--color-brand-gold-dark'),
        'brand-silver': withOpacity('--color-brand-silver'),
        'brand-silver-muted': withOpacity('--color-brand-silver-muted'),

        // 2. Tokens Semánticos Escalables
        background: withOpacity('--color-bg'),
        surface: withOpacity('--color-surface'),
        'surface-dim': withOpacity('--color-surface-dim'),
        'surface-container-lowest': withOpacity('--color-surface-lowest'),
        'surface-container-low': withOpacity('--color-surface-low'),
        'surface-container': withOpacity('--color-surface-container'),
        'surface-container-high': withOpacity('--color-surface-high'),
        'surface-container-highest': withOpacity('--color-surface-highest'),
        'surface-bright': withOpacity('--color-surface-bright'),

        'on-background': withOpacity('--color-on-background'),
        'on-surface': withOpacity('--color-on-surface'),
        'on-surface-variant': withOpacity('--color-on-surface-variant'),
        outline: withOpacity('--color-outline'),
        'outline-variant': withOpacity('--color-outline-variant'),

        primary: withOpacity('--color-primary'),
        'primary-hover': withOpacity('--color-primary-hover'),
        'primary-container': withOpacity('--color-primary-container'),
        'on-primary': withOpacity('--color-on-primary'),
        'on-primary-container': withOpacity('--color-on-primary-container'),

        secondary: withOpacity('--color-secondary'),
        'on-secondary': withOpacity('--color-on-secondary'),

        error: withOpacity('--color-error'),
        'error-container': withOpacity('--color-error-container'),
        'on-error': withOpacity('--color-on-error'),
        success: withOpacity('--color-success'),
        warning: withOpacity('--color-warning'),

        // 3. Alias de conveniencia y retrocompatibilidad
        obsidian: withOpacity('--color-brand-obsidian'),
        charcoal: withOpacity('--color-surface-low'),
        charcoalLight: withOpacity('--color-surface-container'),
        borderDark: withOpacity('--color-border-dark'),
        borderLight: withOpacity('--color-border-light'),
        gold: withOpacity('--color-brand-gold'),
        goldHover: withOpacity('--color-brand-gold-light'),
        goldDark: withOpacity('--color-brand-gold-dark'),
        goldMuted: 'rgb(var(--color-brand-gold) / 0.16)',
        silver: withOpacity('--color-brand-silver'),
        'silver-muted': withOpacity('--color-brand-silver-muted'),
        silverMuted: withOpacity('--color-brand-silver-muted'),
        offwhite: withOpacity('--color-on-surface'),
        muted: withOpacity('--color-outline'),
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        montserrat: ['Montserrat', 'sans-serif'],
        playfair: ['Playfair Display', 'serif'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
        numeric: ['Plus Jakarta Sans', 'sans-serif'],
        'label-numeric': ['Plus Jakarta Sans', 'sans-serif'],
        'headline-xl-mobile': ['Playfair Display', 'serif'],
        'headline-lg': ['Playfair Display', 'serif'],
        'headline-md': ['Playfair Display', 'serif'],
        'body-sm': ['Plus Jakarta Sans', 'sans-serif'],
        'headline-sm': ['Plus Jakarta Sans', 'sans-serif'],
        'label-caps': ['Plus Jakarta Sans', 'sans-serif'],
        'body-lg': ['Plus Jakarta Sans', 'sans-serif'],
        'headline-xl': ['Playfair Display', 'serif'],
        'display-hero-mobile': ['Playfair Display', 'serif'],
        'body-md': ['Plus Jakarta Sans', 'sans-serif'],
        'display-hero': ['Playfair Display', 'serif'],
      },
      fontSize: {
        'label-numeric': ['15px', { lineHeight: '22px', letterSpacing: '0.01em', fontWeight: '500' }],
        'headline-xl-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.01em', fontWeight: '400' }],
        'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.01em', fontWeight: '400' }],
        'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '0em', fontWeight: '500' }],
        'body-sm': ['14px', { lineHeight: '22px', letterSpacing: '0.01em', fontWeight: '400' }],
        'headline-sm': ['18px', { lineHeight: '26px', letterSpacing: '0.01em', fontWeight: '600' }],
        'label-caps': ['12px', { lineHeight: '16px', letterSpacing: '0.12em', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0em', fontWeight: '300' }],
        'headline-xl': ['40px', { lineHeight: '48px', letterSpacing: '-0.015em', fontWeight: '400' }],
        'display-hero-mobile': ['36px', { lineHeight: '44px', letterSpacing: '-0.01em', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '26px', letterSpacing: '0.005em', fontWeight: '400' }],
        'display-hero': ['56px', { lineHeight: '64px', letterSpacing: '-0.02em', fontWeight: '400' }],
      },
      letterSpacing: {
        brand: '0.18em',
        slogan: '0.24em',
        wideLabel: '0.14em',
      },
    },
  },
}
