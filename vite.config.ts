import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    port: 5173,
    // Proxy `/api` calls to your backend during development to avoid CORS.
    // Set `VITE_API_BASE` in your environment to point to your backend,
    // e.g. `VITE_API_BASE=http://localhost:8000 npm run dev`.
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE || 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  }
})

// Proxy configuration note:
// If you run your backend at a different port (e.g. http://localhost:8000) you can
// set VITE_API_BASE=http://localhost:8000 when starting the dev server. Vite will
// automatically proxy `/api` requests to the configured backend during development
// if you add a `server.proxy` entry. Uncomment and adjust the lines below if you
// want that behavior.

/*
server.proxy = {
  '/api': {
    target: process.env.VITE_API_BASE || 'http://localhost:8000',
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(/^\/api/, '/api')
  }
}
*/
