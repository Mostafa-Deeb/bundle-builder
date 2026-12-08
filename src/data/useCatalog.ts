import { useEffect, useState } from 'react'
import type { Catalog } from '../types/catalog'
import { fetchCatalog } from './catalogApi'

export type CatalogState =
  { status: 'loading' } | { status: 'error'; retry: () => void } | { status: 'ready'; catalog: Catalog }

/** Loads the catalog from the API. `retry` starts a new request after an error. */
export function useCatalog(): CatalogState {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ attempt: number; catalog?: Catalog; failed?: boolean } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchCatalog(controller.signal)
      .then((catalog) => setResult({ attempt, catalog }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error('Could not load the catalog:', error)
        setResult({ attempt, failed: true })
      })
    return () => controller.abort()
  }, [attempt])

  // A result from an earlier attempt means the current request is still in flight.
  if (!result || result.attempt !== attempt) return { status: 'loading' }
  if (result.catalog) return { status: 'ready', catalog: result.catalog }
  return { status: 'error', retry: () => setAttempt((n) => n + 1) }
}
