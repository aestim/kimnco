import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild
    ? { outDir: 'dist-ssr', copyPublicDir: false } // only read by scripts/prerender.mjs
    : {
        rollupOptions: {
          output: {
            // The libraries change less often than the site, so browsers can keep them.
            manualChunks: {
              vendor: ['react', 'react-dom', 'react-dom/client', 'react-router-dom', 'react-i18next', 'i18next'],
            }
          }
        }
      },
  // Bundle the libraries too: some of them can't be loaded by Node as they are.
  ssr: { noExternal: true },
}))
