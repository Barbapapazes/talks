import { defineConfig } from 'vite'
import info from 'vite-plugin-info'
import inspect from 'vite-plugin-inspect'
import growthChart from './plugins/growth-chart.ts'
import viteBuild from './plugins/vite-build.ts'
import viteFileSystem from './plugins/vite-file-system.ts'
import viteTransformedFile from './plugins/vite-transformed-file.ts'

export default defineConfig({
  plugins: [
    inspect(),
    growthChart(),
    viteFileSystem(),
    viteTransformedFile(),
    viteBuild(),
    info(),
  ],
  optimizeDeps: {
    include: [
      '@soubiran/slidev-addon-vite > @dagrejs/dagre',
      '@soubiran/slidev-addon-vite > @shikijs/langs/css',
      '@soubiran/slidev-addon-vite > @shikijs/langs/html',
      '@soubiran/slidev-addon-vite > @shikijs/langs/http',
      '@soubiran/slidev-addon-vite > @shikijs/langs/json',
      '@soubiran/slidev-addon-vite > @shikijs/langs/typescript',
      '@soubiran/slidev-addon-vite > @shikijs/langs/vue',
      '@soubiran/slidev-addon-vite > @shikijs/themes/github-light',
      '@soubiran/slidev-addon-vite > @shikijs/transformers',
      '@soubiran/slidev-addon-vite > @tsparticles/engine',
      '@soubiran/slidev-addon-vite > @tsparticles/plugin-emitters',
      '@soubiran/slidev-addon-vite > @tsparticles/slim',
      '@soubiran/slidev-addon-vite > @unovis/ts',
      '@soubiran/slidev-addon-vite > @unovis/vue',
      '@soubiran/slidev-addon-vite > @vue-flow/background',
      '@soubiran/slidev-addon-vite > @vue-flow/core',
      '@soubiran/slidev-addon-vite > @vueuse/core',
      '@soubiran/slidev-addon-vite > reka-ui',
      '@soubiran/slidev-addon-vite > shiki',
      'slidev-addon-inalia',
      'slidev-theme-personal > @tsparticles/confetti',
      '@soubiran/slidev-addon-vite > tailwind-variants',
    ],
  },
  server: {
    hmr: { overlay: false },
  },
})
