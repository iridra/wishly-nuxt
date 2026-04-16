import { resolve } from 'path';
export default defineNuxtConfig({
  css: ['./public/assets/css/tailwind.css'],
  postcss: { plugins: { tailwindcss: {}, autoprefixer: {} } },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  devtools: { enabled: true },
  ssr: false,
  nitro: {
    preset: 'node-server',
    output: { dir: '.output' },
    compatibilityDate: '2026-04-07'
  },
  vite: {
    server: {
      fs: { strict: false }
    },
    optimizeDeps: {
      include: ['lucide-vue-next',
        'vue-sonner',
        'html2canvas',
        '@vue/devtools-core',
        '@vue/devtools-kit',]
    }
  },
  alias: {
    '~': resolve(__dirname),
    '~/server': resolve(__dirname, 'server'),
    '~/server/database': resolve(__dirname, 'server/database'),
    '~/server/utils': resolve(__dirname, 'server/api/utils')
  },
  tailwindcss: {
    configPath: 'tailwind.config.js',
  },
})