import { fileURLToPath } from 'node:url'

export default {
  resolve: {
    alias: {
      '@theme': fileURLToPath(new URL('../../theme', import.meta.url)),
    },
  },
  optimizeDeps: {
    include: ['slidev-addon-inalia', 'reka-ui'],
  },
}
