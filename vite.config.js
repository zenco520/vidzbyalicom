// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Tüm /api isteklerini panel sunucuna (3000) aktar
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        // /api/public/... aynen kalsın; rewrite gerek yok
      },
    },
  },
})
