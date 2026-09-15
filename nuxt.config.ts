
// API: http://localhost:3001/api/v1 (см. bu_backend/PROJECT_CONTEXT.md §24)
export default defineNuxtConfig({
  compatibilityVersion: 4,
  future: {
    compatibilityVersion: 4,
  },

  modules: ['@nuxt/ui', '@pinia/nuxt'],

  
  colorMode: {
    preference: 'light',
    fallback: 'light',
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api/v1',
    },
  },

  devtools: { enabled: true },

  vite: {
    server: {
      port: 3000,
    },
  },
})
