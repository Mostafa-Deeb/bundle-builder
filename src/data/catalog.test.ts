/// <reference types="node" />
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isValidKey, maxQuantityOf } from '../state/selection'
import { catalog } from './catalog'

// The app renders everything from catalog.json, so a bad entry is the most likely real bug.
// These checks catch it in CI instead of in the browser.

const { products, steps } = catalog
const publicFile = (url: string) => existsSync(join(process.cwd(), 'public', url))
const productIds = products.map((p) => p.id)

describe('catalog.json', () => {
  it('has unique product ids without the key separator', () => {
    expect(new Set(productIds).size).toBe(productIds.length)
    for (const id of productIds) expect(id).not.toContain(':')
  })

  it('has unique variant ids within each product', () => {
    for (const product of products) {
      const ids = (product.variants ?? []).map((v) => v.id)
      expect(new Set(ids).size, product.id).toBe(ids.length)
      for (const id of ids) expect(id, product.id).not.toContain(':')
    }
  })

  it('has a step for every product category and products for every step', () => {
    const stepCategories = new Set(steps.map((s) => s.category))
    for (const product of products) expect(stepCategories.has(product.category), product.id).toBe(true)
    for (const step of steps)
      expect(
        products.some((p) => p.category === step.category),
        step.id,
      ).toBe(true)
  })

  it('has valid prices', () => {
    for (const product of products) {
      expect(product.price, product.id).toBeGreaterThanOrEqual(0)
      if (product.compareAt != null) expect(product.compareAt, product.id).toBeGreaterThan(product.price)
    }
    expect(catalog.shipping.price).toBeGreaterThanOrEqual(0)
    expect(catalog.financing.months).toBeGreaterThan(0)
  })

  it('points every image at a file in public/', () => {
    const urls = [
      ...products.flatMap((p) => [p.image, ...(p.variants ?? []).flatMap((v) => [v.swatch, v.image ?? p.image])]),
      ...steps.map((s) => s.icon),
      catalog.shipping.icon,
      catalog.guarantee.image,
    ]
    const missing = [...new Set(urls)].filter((url) => !publicFile(url))
    expect(missing).toEqual([])
  })

  it('seeds only valid lines within each product’s limit', () => {
    for (const [key, quantity] of Object.entries(catalog.initialSelection)) {
      expect(isValidKey(products, key), key).toBe(true)
      const product = products.find((p) => p.id === key.split(':')[0])
      expect(quantity, key).toBeGreaterThan(0)
      expect(quantity, key).toBeLessThanOrEqual(maxQuantityOf(product))
    }
  })

  it('keeps locked products in the seed, since they cannot be added by the shopper', () => {
    for (const product of products.filter((p) => p.locked)) {
      expect(catalog.initialSelection[product.id], product.id).toBeGreaterThan(0)
    }
  })
})
