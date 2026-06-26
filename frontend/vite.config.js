import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Node.js backend
      '/api': {
        target:       'http://localhost:3000',
        changeOrigin: true,
      },
      // Python AI service  ← NEW
      '/ai': {
        target:       'http://localhost:8000',
        changeOrigin: true,
        rewrite:      (path) => path.replace(/^\/ai/, ''),
      },
    },
  },
})