import type { Catalog } from '../types/catalog'

export const CATALOG_URL = '/api/catalog'

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** A light shape check: the response is data from the network, not a trusted import. */
export function isCatalog(value: unknown): value is Catalog {
  return (
    isObject(value) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    Array.isArray(value.products) &&
    value.products.length > 0 &&
    isObject(value.initialSelection) &&
    isObject(value.shipping) &&
    isObject(value.financing) &&
    isObject(value.guarantee)
  )
}

export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  const response = await fetch(CATALOG_URL, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`Catalog request failed with ${response.status}`)
  const data: unknown = await response.json()
  if (!isCatalog(data)) throw new Error('Catalog response has an unexpected shape')
  return data
}
