import { defineConfig } from 'cf/config'

export default defineConfig({
  accountId: '791273e4d0a39e921e3dc7a6a76acf61',
  worker: {
    name: 'talks',
    compatibilityDate: '2026-04-12',
    assets: {
      notFoundHandling: '404-page',
      htmlHandling: 'drop-trailing-slash',
    },
    domains: ['talks.soubiran.dev'],
    logpush: false,
    previewUrls: false,
    workersDev: false,
  },
})
