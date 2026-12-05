import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    // In development the API (foundry-os, :8080) is reached through the dev
    // server, so the browser sees one origin and the HttpOnly refresh cookie
    // works without CORS. The Origin header is kept as the browser sent it:
    // the API checks it against CORS_ALLOWED_ORIGINS on the auth endpoints.
    proxy: {
      '/v1': { target: 'http://127.0.0.1:8080', changeOrigin: false },
    },
  },
})
