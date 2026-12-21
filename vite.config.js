import { defineConfig } from 'vite'
import staticSite from './scripts/site-plugin.js'

export default defineConfig({
  // Pages use root-relative links, so the site is expected to be served from the domain root
  base: '/',
  plugins: [staticSite()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: 'index.html'
    }
  }
})
