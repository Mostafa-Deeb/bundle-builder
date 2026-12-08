import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'
import { catalog } from '../data/catalog'

// The app loads its catalog from GET /api/catalog. Serve the real catalog.json by default;
// tests can override fetch to simulate failures.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify(catalog), { headers: { 'Content-Type': 'application/json' } })),
  )
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.unstubAllGlobals()
})
