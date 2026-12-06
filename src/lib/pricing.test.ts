import { describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import { computeTotals, discountPercent } from './pricing'

describe('computeTotals', () => {
  it('prices the seeded system from product data', () => {
    const totals = computeTotals(catalog.products, catalog.initialSelection)
    expect(totals.total).toBe(209.87)
    expect(totals.compareAtTotal).toBe(260.79)
    expect(totals.savings).toBe(50.92)
  })

  it('tracks variants of the same product separately', () => {
    const totals = computeTotals(catalog.products, { 'cam-v4:white': 2, 'cam-v4:black': 1 })
    expect(totals.total).toBe(83.94)
  })

  it('ignores zero quantities and unknown products', () => {
    const totals = computeTotals(catalog.products, { 'cam-v4:white': 0, nope: 3 })
    expect(totals.total).toBe(0)
  })
})

describe('discountPercent', () => {
  it('matches the badges in the design', () => {
    expect(discountPercent(27.98, 35.98)).toBe(22)
    expect(discountPercent(34.98, 39.98)).toBe(12)
    expect(discountPercent(69.98, 89.98)).toBe(22)
  })

  it('returns null without a real discount', () => {
    expect(discountPercent(69.98, null)).toBeNull()
  })
})
