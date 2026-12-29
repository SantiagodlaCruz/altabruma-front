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
      title: 'ALTABRUMA — Café de Estricta Altura | Iniciar Sesión',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Accede a tu cuenta de Altabruma Café de Especialidad.' },
      ],
      link: [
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
