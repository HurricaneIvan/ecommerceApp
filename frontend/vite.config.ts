import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Spring Boot API runs on :8080. We proxy /api through Vite's dev server
// so the browser only ever talks to :5173 — this sidesteps CORS entirely in
// dev without needing any backend change. In production, point VITE_API_BASE
// at the deployed API (or serve the built assets from Spring Boot itself).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
