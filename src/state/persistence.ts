import type { Catalog } from '../types/catalog'
import { sanitizeSelection, type SelectionState } from './selection'

export const STORAGE_KEY = 'bundle-builder:system'
const VERSION = 1

interface SavedSystem {
  version: number
  savedAt: string
  selection: unknown
  activeVariants: unknown
}

/** Stores the system. Returns false when storage is unavailable (private mode, quota, blocked). */
export function saveSystem(state: SelectionState): boolean {
  const payload: SavedSystem = {
    version: VERSION,
    savedAt: new Date().toISOString(),
    selection: state.selection,
    activeVariants: state.activeVariants,
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

/** Keeps only variant choices that still exist in the catalog. */
function sanitizeActiveVariants(catalog: Catalog, raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') return {}
  const clean: Record<string, string> = {}
  for (const [productId, variantId] of Object.entries(raw)) {
    const product = catalog.products.find((p) => p.id === productId)
    if (typeof variantId === 'string' && product?.variants?.some((v) => v.id === variantId)) {
      clean[productId] = variantId
    }
  }
  return clean
}

/**
 * Reads the saved system, or null when there is none or it can't be used.
 * Stored data is untrusted: anything that no longer matches the catalog is dropped.
 */
export function loadSavedSystem(catalog: Catalog): SelectionState | null {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
  if (!raw) return null

  let saved: Partial<SavedSystem>
  try {
    saved = JSON.parse(raw)
  } catch {
    return null
  }
  if (!saved || typeof saved !== 'object' || saved.version !== VERSION) return null

  return {
    selection: sanitizeSelection(catalog.products, saved.selection),
    activeVariants: sanitizeActiveVariants(catalog, saved.activeVariants),
  }
}

/** Removes the saved system. Used by the error screen's "Start over". */
export function clearSavedSystem(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage is unavailable, so there is nothing saved to clear.
  }
}
