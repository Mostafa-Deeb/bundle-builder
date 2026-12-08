import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/**
 * Serves GET /api/catalog from src/data/catalog.json in `vite dev` and `vite preview`,
 * mirroring the Netlify Function (netlify/functions/catalog.mts) used in production.
 */
function catalogApi(): Plugin {
  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url?.split('?')[0] !== '/api/catalog') return next()
    res.setHeader('Content-Type', 'application/json')
    res.end(readFileSync(new URL('./src/data/catalog.json', import.meta.url)))
  }
  return {
    name: 'catalog-api',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

export default defineConfig({
  plugins: [react(), catalogApi()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
