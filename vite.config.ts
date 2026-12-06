import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { enhancedImages } from '@sveltejs/enhanced-img';
import { fileURLToPath } from 'node:url';

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  plugins: [svelte(), enhancedImages() ],
  server: { host: true },
  base: process.env.BASE,
  build: {
    rollupOptions: {
      input: {
        main: page('./index.html'),
        impressum: page('./impressum/index.html'),
        datenschutz: page('./datenschutz/index.html'),
      },
    },
  },
})
