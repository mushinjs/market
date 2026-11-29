import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Published at https://mushinjs.github.io/market/. The index is fetched at run time from ./index.json, next to the
// page: the workflow puts it there; `npm run index` writes one into public/ for development.
export default defineConfig({
  base: '/market/',
  plugins: [vue()],
})
