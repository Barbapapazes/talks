import { defineConfig } from 'vite'

export default defineConfig({
  optimizeDeps: {
    include: ['slidev-addon-inalia', 'reka-ui'],
  },
})
