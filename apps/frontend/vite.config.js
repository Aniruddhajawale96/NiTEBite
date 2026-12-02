import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Locally: proxy to localhost:8000
  // Inside Docker: VITE_API_URL=http://api:8000 (set by docker-compose)
  const backendHttp = env.VITE_API_URL || 'http://localhost:8000'
  const backendWs  = backendHttp.replace(/^http/, 'ws')

  return {
    plugins: [react()],

    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,

      proxy: {
        // All /api/... calls forwarded to FastAPI backend
        '/api': {
          target: backendHttp,
          changeOrigin: true,
        },
        // All /ws/... WebSocket calls forwarded to FastAPI backend
        '/ws': {
          target: backendWs,
          ws: true,
          changeOrigin: true,
        },
      },
    },

    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
    },

    // src/framer/ contains Framer design-tool components that import the
    // "framer" package (not installed). They are design references only —
    // never imported by the app. Exclude them from the build entirely.
    optimizeDeps: {
      exclude: ['framer'],
    },
  }
})
