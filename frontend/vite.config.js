import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // every request to /api/... is forwarded to the Express backend
    proxy: { '/api': 'http://localhost:4000' },
  },
})
