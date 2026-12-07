import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  return {
    plugins: [
      react(),
      basicSsl()
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            jspdf: ['jspdf'],
            lucide: ['lucide-react']
          }
        }
      },
      chunkSizeWarningLimit: 1000
    },
    server: {
      host: true,
      port: 5173,
      https: true
    }
  }
})
