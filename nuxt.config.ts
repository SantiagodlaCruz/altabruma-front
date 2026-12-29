const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || 'https://altabrumacafe.com').replace(/\/+$/, '')

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
  ],

  tailwindcss: {
    exposeConfig: false,
    viewer: false,
  },

  css: ['~/assets/css/theme.css', '~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: {
        lang: 'es',
        class: 'dark',
        'data-theme': 'altabruma-dark',
      },
      title: 'ALTABRUMA — Café de Especialidad de Estricta Altura',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#181617' },
        { name: 'description', content: 'Café de especialidad de estricta altura cosechado en Chiapas, México. Envíos a todo México.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'ALTABRUMA' },
        { property: 'og:locale', content: 'es_MX' },
        { property: 'og:url', content: siteUrl },
        { property: 'og:title', content: 'ALTABRUMA — Café de Especialidad de Estricta Altura' },
        { property: 'og:description', content: 'Café de especialidad de estricta altura cosechado en Chiapas, México. Envíos a todo México.' },
        { property: 'og:image', content: `${siteUrl}/images/og-altabruma.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'ALTABRUMA — Café de Especialidad' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: 'ALTABRUMA — Café de Especialidad de Estricta Altura' },
        { name: 'twitter:description', content: 'Café de especialidad de estricta altura cosechado en Chiapas, México. Envíos a todo México.' },
        { name: 'twitter:image', content: `${siteUrl}/images/og-altabruma.png` },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Montserrat:wght@200;300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api/v1',
      stripePublishableKey: process.env.NUXT_PUBLIC_STRIPE_KEY || '',
      googleClientId: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '',
    },
  },

  routeRules: {
    '/api/v1/**': {
      proxy: `${process.env.NUXT_API_PROXY_TARGET || 'http://127.0.0.1:8000'}/api/v1/**`,
    },
  },

  vite: {
    server: {
      allowedHosts: true,
    },
  },

  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
})
