import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const VIRTUAL_TAILWIND_ID = 'virtual:tailwind.css'
const RESOLVED_VIRTUAL_TAILWIND_ID = path.resolve(process.cwd(), 'src/__tailwind_virtual__.css')

const TAILWIND_ENTRY = `
@import "tailwindcss";

@theme {
  --color-cream: #faf3e6;
  --color-canvas: #f7f2e6;
  --color-card: #ede6d7;
  --color-nb-red: #da0711;
  --color-ink: #111111;
  --color-ink-pure: #000000;
  --color-muted: #666666;
  --color-mustard: #ffca3a;
  --color-star: #ffd21f;
  --color-paper: #fffdf8;

  --font-display: 'League Gothic', sans-serif;
  --font-brand: 'Bowlby One SC', sans-serif;
  --font-body: 'Oswald', sans-serif;
  --font-mono: 'Space Mono', 'Courier New', monospace;
}

@layer base {
  html {
    -webkit-font-smoothing: antialiased;
    scroll-behavior: smooth;
  }
  body {
    margin: 0;
    background-color: #faf3e6;
    color: #111111;
    font-family: 'Oswald', system-ui, sans-serif;
  }
}

/* Native top-layer dialog scroll containment */
dialog:modal {
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: rgba(17, 17, 17, 0.55);
  backdrop-filter: blur(3px);
  overflow: hidden;
  overscroll-behavior: contain;
}
`

function virtualTailwindEntry() {
  return {
    name: 'nitebite-admin-virtual-tailwind-entry',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL_TAILWIND_ID) return RESOLVED_VIRTUAL_TAILWIND_ID
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_TAILWIND_ID) return TAILWIND_ENTRY
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Locally: proxy to localhost:8000
  // Inside Docker: VITE_API_URL=http://api:8000 (set by docker-compose)
  const backendHttp = env.VITE_API_URL || 'http://localhost:8000'
  const backendWs = backendHttp.replace(/^http/, 'ws')

  return {
    plugins: [virtualTailwindEntry(), tailwindcss(), react()],

    server: {
      host: '0.0.0.0',
      port: 3001,
      strictPort: true,
      allowedHosts: true,

      proxy: {
        '/api': {
          target: backendHttp,
          changeOrigin: true,
        },
        '/ws': {
          target: backendWs,
          ws: true,
          changeOrigin: true,
        },
        '/uploads': {
          target: backendHttp,
          changeOrigin: true,
        },
      },
    },

    preview: {
      host: '0.0.0.0',
      port: 3001,
      strictPort: true,
      allowedHosts: true,
    },
  }
})
