import { defineConfig } from 'vite'

export default defineConfig({
  // Relative URLs, so the site works at /ann-arbor-rentals/ and under any other repo name.
  base: './',
  worker: { format: 'es' },
  build: {
    rollupOptions: { input: ['index.html', 'companies.html'] },
  },
})
