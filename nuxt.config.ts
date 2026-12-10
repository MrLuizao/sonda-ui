export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: false },
  ssr: false,
  future: {
    compatibilityVersion: 4
  },
  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vite-pwa/nuxt'
  ],
  colorMode: {
    preference: 'light',
    fallback: 'light',
    classSuffix: ''
  },
  runtimeConfig: {
    public: {
      // Cambiar a true (o usar NUXT_PUBLIC_SHOW_INTERNAL_WORKSPACES=true) para habilitar Mutcha Pizza
      showInternalWorkspaces: false,
      // Cambiar a false (o usar NUXT_PUBLIC_SHOW_SUPER_ADMIN_OPTION=false) para ocultar el acceso Super Admin en demos
      showSuperAdminOption: false,
      defaultWorkspaceId: 'cafe-nomada',
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
      firebaseMeasurementId: ''
    }
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Sonda — Auditorías Operativas · Fundere',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' },
        { name: 'theme-color', content: '#F7F5F5' },
        { name: 'description', content: 'Sonda by Fundere: plataforma SaaS de auditorías operativas para cadenas de restaurantes con evidencias antes/después, firma digital y reportes PDF.' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Outfit:wght@300;400;500;600;700&display=swap' }
      ]
    }
  },
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Sonda — Auditorías Operativas',
      short_name: 'Sonda',
      description: 'Sonda by Fundere: auditorías operativas con soporte offline, fotos antes/después y firma digital.',
      theme_color: '#F7F5F5',
      background_color: '#F7F5F5',
      display: 'standalone',
      orientation: 'portrait'
    },
    workbox: {
      navigateFallback: '/'
    }
  }
})
