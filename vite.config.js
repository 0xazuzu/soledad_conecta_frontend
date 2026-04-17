import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** Origen del API (sin path). El navegador pide `/api/...` al dev server y Vite reenvía a `{SOLEDAD_API}/api/...`. */
const SOLEDAD_API = 'https://soledad-back.azuzu.dev'

const apiProxy = {
  target: SOLEDAD_API,
  changeOrigin: true,
  secure: true,
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq, req) => {
      const path = req.url ?? ''
      const dest = `${SOLEDAD_API}${path}`
      console.log(`[vite proxy] ${req.method} ${path} → ${dest}`)
    })
    proxy.on('error', (err) => {
      console.error('[vite proxy]', err.message)
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    middlewareMode: false,
    proxy: {
      '/api': apiProxy,
    },
  },
  preview: {
    middlewareMode: false,
    proxy: {
      '/api': apiProxy,
    },
  },
})
