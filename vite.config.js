import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Endpoint dev del backend para el proxy (same-origin => CORS irrelevante).
  // Se puede fijar con BACKEND_URL en el entorno o en un archivo .env.
  const env = loadEnv(mode, process.cwd(), '')
  const backendOrigin = env.BACKEND_URL || process.env.BACKEND_URL || 'http://localhost:3000'

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      // host: true escucha en la red local para probar desde celulares/otras
      // maquinas: http://<IP-LAN>:5173. Las llamadas a /api y /socket.io se
      // proxyan al backend, asi todas las URLs del navegador son same-origin.
      host: true,
      port: 5173,
      proxy: {
        '/api': {
          target: backendOrigin,
          changeOrigin: true,
        },
        '/socket.io': {
          target: backendOrigin,
          changeOrigin: true,
          ws: true,
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './tests/setup.js'
    }
  }
})
