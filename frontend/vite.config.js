import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The backend URL can be overridden with BACKEND_URL (e.g. BACKEND_URL=http://localhost:8081 npm run dev)
const backend = process.env.BACKEND_URL || 'http://localhost:8080'

// Requests through the proxy are same-origin for the browser, so drop the Origin header:
// otherwise Spring's CORS filter rejects any dev URL not in its allow-list (e.g. 127.0.0.1 or another port).
const proxyTo = (target) => ({
  target,
  changeOrigin: true,
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
  }
})

const proxy = {
  '/api': proxyTo(backend),
  '/uploads': proxyTo(backend)
}

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy },
  preview: { port: 3000, proxy }
})
