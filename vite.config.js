import { defineConfig } from 'vite'
import { generateCatalogPages } from './tools/build-catalog.mjs'

export default defineConfig({
  plugins: [{
    name: 'angeles-catalog-pages',
    apply: 'build',
    async closeBundle() { await generateCatalogPages() }
  }]
})
