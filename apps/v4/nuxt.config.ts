import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-05-05',
  devtools: { enabled: true },
  srcDir: '.',
  css: ['~/assets/css/main.css', 'vue-sonner/style.css'],
  modules: ['@nuxtjs/color-mode', '@nuxt/content', 'nuxt-shiki', 'nuxt-og-image', '@nuxt/image', '@nuxt/fonts'],
  components: [
    { path: '~/components', ignore: ['_internal/*', '_internal/**/*', 'examples/*', 'examples/**/*'] },
    // The demos of a base (demo/<base>) replace the shared demos of the same name by path, so they are not global components.
    { path: '~/components/demo', pathPrefix: false, ignore: ['*/**'] },
    { path: '~/components/content', global: true, pathPrefix: false },
    {
      path: '~/registry/new-york-v4/ui/accordion',
      global: true,
      pathPrefix: false,
      ignore: ['*.ts'],
    },
  ],
  content: {
    build: {
      markdown: {
        highlight: false,
      },
    },
    database: {
      type: 'd1',
      bindingName: 'DB',
    },
    // required to prevent error related to better-sqlite3 during build and deploy
    experimental: {
      sqliteConnector: 'native',
    },
  },
  shiki: {
    defaultTheme: {
      light: 'github-light-default',
      dark: 'github-dark',
    },
    bundledLangs: [
      'ts',
      'tsx',
      'js',
      'vue',
      'html',
      'json',
      'bash',
      'astro',
      'toml',
    ],
  },
  vite: {
    optimizeDeps: {
      include: [
        '@dnd-kit/abstract/modifiers',
        '@lucide/vue',
        '@vase-ui/vue/accordion',
        '@vase-ui/vue/alert-dialog',
        '@vase-ui/vue/autocomplete',
        '@vase-ui/vue/avatar',
        '@vase-ui/vue/button',
        '@vase-ui/vue/calendar',
        '@vase-ui/vue/checkbox',
        '@vase-ui/vue/collapsible',
        '@vase-ui/vue/combobox',
        '@vase-ui/vue/context-menu',
        '@vase-ui/vue/dialog',
        '@vase-ui/vue/drawer',
        '@vase-ui/vue/menu',
        '@vase-ui/vue/menubar',
        '@vase-ui/vue/navigation-menu',
        '@vase-ui/vue/number-field',
        '@vase-ui/vue/otp-field',
        '@vase-ui/vue/popover',
        '@vase-ui/vue/preview-card',
        '@vase-ui/vue/progress',
        '@vase-ui/vue/radio',
        '@vase-ui/vue/radio-group',
        '@vase-ui/vue/range-calendar',
        '@vase-ui/vue/resizable',
        '@vase-ui/vue/scroll-area',
        '@vase-ui/vue/select',
        '@vase-ui/vue/separator',
        '@vase-ui/vue/slider',
        '@vase-ui/vue/switch',
        '@vase-ui/vue/tabs',
        '@vase-ui/vue/toggle',
        '@vase-ui/vue/toggle-group',
        '@vase-ui/vue/tooltip',
        '@vueuse/core',
        'class-variance-authority',
        'cn',
        'dnd-kit-vue',
        'qrcode',
        'reka-ui',
        'shiki/langs/astro.mjs',
        'shiki/langs/bash.mjs',
        'shiki/langs/js.mjs',
        'shiki/langs/toml.mjs',
        'shiki/langs/ts.mjs',
        'shiki/themes/github-light-default.mjs',
        'shiki/themes/min-dark.mjs',
        'shiki/themes/min-light.mjs',
        'temporal-polyfill/full/global',
        'temporal-polyfill/shim',
      ],
    },
    plugins: [tailwindcss() as any],
    ssr: {
      noExternal: [
        '@tabler/icons-vue',
        '@lucide/vue',
        '@hugeicons/vue',
        '@hugeicons/core-free-icons',
        '@phosphor-icons/vue',
        '@remixicon/vue',
      ],
    },
  },
  build: {
    transpile: ['vee-validate', 'vue-sonner'],
  },
  routeRules: {
    // Static assets - immutable, long cache
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    // Pages - prerender as static (reset on each deploy)
    '/docs/**': { prerender: true },
    '/blocks/**': { prerender: true },
    '/charts/**': { prerender: true },
    '/examples/**': { prerender: true },
    '/colors/**': { prerender: true },
    '/themes': { prerender: true },
    // JSON API - edge-cached at CF, survives across Worker invocations
    '/api/**': {
      headers: {
        'cache-control': 'public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400',
      },
    },
    // Raw markdown endpoint
    '/raw/**': {
      headers: {
        'cache-control': 'public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400',
      },
    },
  },
  nitro: {
    preset: 'cloudflare-module',
    compressPublicAssets: true,
    prerender: {
      crawlLinks: true,
      routes: ['/'],
      failOnError: false,
      autoSubfolderIndex: false,
    },
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
      wrangler: {
        name: 'shadcn-vue-nuxt',
        d1_databases: [
          {
            binding: 'DB',
            database_id: '4c26cb33-9277-4c9b-8433-42f0a6e84b69',
          },
        ],
        observability: {
          logs: {
            enabled: true,
            head_sampling_rate: 1,
            invocation_logs: true,
          },
        },
      },
    },
    serverAssets: [
      { baseName: 'blocks', dir: '../registry/new-york-v4/blocks' },
    ],
  },
  app: {
    head: {
      link: [
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'shortcut icon', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        // Geist/Geist Mono are emitted eagerly by @nuxt/fonts (see `fonts.families`).
        // Other fonts are resolved on demand via useFontLoader() + unifont, which
        // still hits Bunny at runtime — hence the preconnect.
        { rel: 'preconnect', href: 'https://fonts.bunny.net', crossorigin: '' },
      ],
      meta: [{ name: 'keywords', content: 'Nuxt,Vue,Tailwind CSS,Components,shadcn' }],
    },
  },
  fonts: {
    defaults: {
      subsets: ['latin'],
      styles: ['normal'],
    },
    // `global: true` emits the @font-face into nuxt-fonts-global.css, which is both
    // how the docs get Geist without a render-blocking external stylesheet and how
    // nuxt-og-image discovers the family at build time.
    families: [
      { name: 'Geist', weights: [400, 500, 600, 700], global: true },
      { name: 'Geist Mono', weights: [400, 500], global: true },
    ],
  },
  ogImage: {
    // Each page that has an OG image is prerendered. The worker then needs no renderer and no secret for signed image URLs.
    zeroRuntime: true,
    // The build renders the pages and the images in one thread, so an image can wait longer than the default of 15 s.
    security: { renderTimeout: 60_000 },
  },
})
