export default defineNuxtConfig({
  compatibilityDate: '2025-03-01',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: [
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
    '~/assets/css/buttons.css',
  ],
  components: [{ path: '~/components', pathPrefix: false }],
  typescript: {
    strict: true,
    typeCheck: false,
  },
  experimental: {
    appManifest: false,
  },
  nitro: {
    prerender: {
      crawlLinks: false,
      routes: [
        '/hakkinda',
        '/sss',
        '/iletisim',
        '/gizlilik',
        '/kullanim-kosullari',
      ],
    },
  },
  app: {
    head: {
      htmlAttrs: {
        lang: 'tr',
      },
      title: 'filmkutusu',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#121110' },
        {
          name: 'description',
          content: 'Film kesfet, puanla, yorum yaz ve kendi izleme listelerini olustur.',
        },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Syne:wght@500;600;700;800&display=swap',
        },
      ],
    },
  },
  runtimeConfig: {
    public: {
      // Nuxt, NUXT_PUBLIC_* ortam degiskenlerini calisma zamaninda otomatik esler.
      apiBase: 'http://localhost:3001/api',
      siteUrl: 'http://localhost:3000',
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: '',
    },
  },
  routeRules: {
    '/': { ssr: true },
    '/filmler': { ssr: true },
    '/filmler/**': { ssr: true },
    '/arama': { ssr: true },
    '/turler/**': { ssr: true },
    '/studyolar/**': { ssr: true },
    '/seckiler/**': { ssr: true },
    '/yorumlar': { ssr: true },
    '/hakkinda': { prerender: true },
    '/sss': { prerender: true },
    '/iletisim': { prerender: true },
    '/gizlilik': { prerender: true },
    '/kullanim-kosullari': { prerender: true },
    '/giris': { ssr: false },
    '/kayit': { ssr: false },
    '/sifre-sifirla': { ssr: false },
    '/hesabim': { ssr: false },
    '/hesabim/**': { ssr: false },
  },
})
