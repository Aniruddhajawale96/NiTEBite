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
  --font-marker: 'Permanent Marker', cursive;
  --font-sticker: 'Knewave', cursive;
  --font-stamp: 'Anton', 'Oswald', sans-serif;

  --animate-hs-up: hs-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  --animate-hs-burger: hs-burger 0.9s 0.1s cubic-bezier(0.22, 1, 0.36, 1) both;
  --animate-hs-pop: hs-pop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  --animate-hs-float: hs-float 5s ease-in-out infinite;
  --animate-hs-marquee: hs-marquee 30s linear infinite;
  --animate-ms-scroll: ms-scroll 36s linear infinite;
  --animate-ms-float: ms-float 5s ease-in-out infinite;
  --animate-story-float-neg: story-float-neg 5.3s ease-in-out infinite;
  --animate-story-float-pos: story-float-pos 6.1s ease-in-out infinite;
  --animate-story-float-cheesy: story-float-cheesy 4.8s ease-in-out infinite;
  --animate-story-float-spicy: story-float-spicy 5.7s ease-in-out infinite;

  @keyframes hs-up {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: none; }
  }
  @keyframes hs-burger {
    from { opacity: 0; transform: translateY(60px) scale(0.96); }
    to { opacity: 1; transform: none; }
  }
  @keyframes hs-pop {
    0% { opacity: 0; transform: scale(0.3) rotate(-18deg); }
    100% { opacity: 1; transform: none; }
  }
  @keyframes hs-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px) rotate(3deg); }
  }
  @keyframes hs-marquee {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  @keyframes ms-scroll {
    from { transform: translateX(0); }
    to { transform: translateX(-50%); }
  }
  @keyframes ms-float {
    0%, 100% { transform: translateY(0) rotate(0); }
    50% { transform: translateY(-8px) rotate(3deg); }
  }
  @keyframes story-float-neg {
    0%, 100% { transform: rotate(-10deg) translateY(0); }
    50% { transform: rotate(-10deg) translateY(-10px); }
  }
  @keyframes story-float-pos {
    0%, 100% { transform: rotate(8deg) translateY(0); }
    50% { transform: rotate(8deg) translateY(-10px); }
  }
  @keyframes story-float-cheesy {
    0%, 100% { transform: rotate(7deg) translateY(0); }
    50% { transform: rotate(7deg) translateY(-10px); }
  }
  @keyframes story-float-spicy {
    0%, 100% { transform: rotate(-9deg) translateY(0); }
    50% { transform: rotate(-9deg) translateY(-10px); }
  }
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
    font-family: 'Oswald', sans-serif;
  }
}
`

function virtualTailwindEntry() {
  return {
    name: 'nitebite-virtual-tailwind-entry',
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
  const backendWs  = backendHttp.replace(/^http/, 'ws')

  return {
    plugins: [virtualTailwindEntry(), tailwindcss(), react()],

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
        // Uploaded menu & category images served by FastAPI backend
        '/uploads': {
          target: backendHttp,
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
