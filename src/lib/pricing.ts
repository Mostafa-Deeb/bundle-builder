import type { Product, Selection } from '../types/catalog'

export const lineKey = (productId: string, variantId?: string) =>
  variantId ? `${productId}:${variantId}` : productId

export const productIdOf = (key: string) => key.split(':')[0]

/** Work in cents so totals don't drift (0.1 + 0.2). */
const cents = (n: number) => Math.round(n * 100)

export interface Totals {
  total: number
  compareAtTotal: number
  savings: number
}

/** Shipping is free and stays out of both totals, matching the design. */
export function computeTotals(products: Product[], selection: Selection): Totals {
  const byId = new Map(products.map((p) => [p.id, p]))
  let total = 0
  let compareAtTotal = 0
  for (const [key, qty] of Object.entries(selection)) {
    const product = byId.get(productIdOf(key))
    if (!product || qty <= 0) continue
    total += cents(product.price) * qty
    compareAtTotal += cents(product.compareAt ?? product.price) * qty
  }
  return {
    total: total / 100,
    compareAtTotal: compareAtTotal / 100,
    savings: (compareAtTotal - total) / 100,
  }
}

export function discountPercent(price: number, compareAt?: number | null): number | null {
  if (!compareAt || compareAt <= price) return null
  return Math.floor(((compareAt - price) / compareAt) * 100)
}

export const formatPrice = (n: number) => `$${n.toFixed(2)}`
