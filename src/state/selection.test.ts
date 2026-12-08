import { describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import type { Product } from '../types/catalog'
import {
  cardKeyOf,
  createSelectionReducer,
  initialSelectionState,
  isValidKey,
  MAX_QUANTITY,
  quantityOf,
  reviewGroups,
  sanitizeSelection,
  selectedCount,
  type SelectionAction,
  type SelectionState,
} from './selection'

const { products } = catalog
const reducer = createSelectionReducer(products)
const product = (id: string) => products.find((p) => p.id === id) as Product
const run = (state: SelectionState, ...actions: SelectionAction[]) => actions.reduce(reducer, state)
const seed = () => initialSelectionState(catalog)

describe('variant quantities', () => {
  const floodlight = product('cam-floodlight-v2')

  it('binds the card stepper to the active variant and keeps other variants untouched', () => {
    let state = seed()
    state = run(state, { type: 'increment', key: cardKeyOf(state, floodlight) })
    state = run(state, { type: 'increment', key: cardKeyOf(state, floodlight) })
    expect(quantityOf(state, cardKeyOf(state, floodlight))).toBe(2)

    state = run(state, { type: 'selectVariant', productId: floodlight.id, variantId: 'black' })
    expect(cardKeyOf(state, floodlight)).toBe('cam-floodlight-v2:black')
    expect(quantityOf(state, cardKeyOf(state, floodlight))).toBe(0)
    expect(state.selection['cam-floodlight-v2:white']).toBe(2)
  })

  it('shows every variant with a quantity as its own review line', () => {
    const state = run(
      seed(),
      { type: 'setQuantity', key: 'cam-floodlight-v2:white', quantity: 2 },
      { type: 'selectVariant', productId: 'cam-floodlight-v2', variantId: 'black' },
      { type: 'increment', key: 'cam-floodlight-v2:black' },
    )
    const cameras = reviewGroups(products, state.selection)[0]
    const floodlightLines = cameras.lines.filter((l) => l.product.id === 'cam-floodlight-v2')
    expect(floodlightLines.map((l) => [l.variant?.label, l.quantity])).toEqual([
      ['White', 2],
      ['Black', 1],
    ])
  })

  it('defaults to the first variant and uses a plain key for products without variants', () => {
    expect(cardKeyOf(seed(), product('cam-v4'))).toBe('cam-v4:white')
    expect(cardKeyOf(seed(), product('duo-cam-doorbell'))).toBe('duo-cam-doorbell')
  })

  it('ignores variants the product does not have', () => {
    const state = seed()
    expect(run(state, { type: 'selectVariant', productId: 'cam-pan-v3', variantId: 'grey' })).toBe(state)
    expect(run(state, { type: 'selectVariant', productId: 'duo-cam-doorbell', variantId: 'white' })).toBe(state)
  })
})

describe('quantities', () => {
  it('never goes below zero and removes the line at zero', () => {
    const state = run(seed(), { type: 'decrement', key: 'cam-v4:white' }, { type: 'decrement', key: 'cam-v4:white' })
    expect('cam-v4:white' in state.selection).toBe(false)
  })

  it('caps at the maximum', () => {
    const state = run(seed(), { type: 'setQuantity', key: 'duo-cam-doorbell', quantity: 500 })
    expect(state.selection['duo-cam-doorbell']).toBe(MAX_QUANTITY)
  })

  it('keeps locked products fixed', () => {
    const state = seed()
    expect(run(state, { type: 'increment', key: 'sense-hub' }, { type: 'decrement', key: 'sense-hub' })).toBe(state)
  })

  it('ignores invalid keys', () => {
    const state = seed()
    expect(run(state, { type: 'increment', key: 'cam-v4' })).toBe(state)
    expect(run(state, { type: 'increment', key: 'not-a-product' })).toBe(state)
  })
})

describe('selectedCount', () => {
  it('matches the "2 selected" on the cameras step', () => {
    expect(selectedCount(products, seed().selection, 'cameras')).toBe(2)
  })

  it('counts a product once even with several variants chosen', () => {
    const selection = { 'cam-v4:white': 1, 'cam-v4:black': 3 }
    expect(selectedCount(products, selection, 'cameras')).toBe(1)
  })
})

describe('reviewGroups', () => {
  it('groups the seed in the design order with the right lines', () => {
    const groups = reviewGroups(products, seed().selection)
    expect(groups.map((g) => [g.label, g.lines.map((l) => l.product.title)])).toEqual([
      ['Cameras', ['Wyze Cam v4', 'Wyze Cam Pan v3']],
      ['Sensors', ['Wyze Sense Motion Sensor', 'Wyze Sense Hub (Required)']],
      ['Accessories', ['Wyze MicroSD Card (256GB)']],
      ['Plan', ['Cam Unlimited']],
    ])
  })

  it('computes line amounts from the quantity', () => {
    const lines = reviewGroups(products, seed().selection).flatMap((g) => g.lines)
    const byKey = Object.fromEntries(lines.map((l) => [l.key, l]))
    expect(byKey['cam-pan-v3:white']).toMatchObject({ price: 69.96, compareAt: 79.96 })
    expect(byKey['sense-motion-sensor']).toMatchObject({ price: 59.98, compareAt: null })
    expect(byKey['sense-hub']).toMatchObject({ price: 0, compareAt: 29.92 })
  })

  it('leaves out empty groups', () => {
    expect(reviewGroups(products, { 'cam-v4:white': 1 }).map((g) => g.label)).toEqual(['Cameras'])
  })
})

describe('sanitizeSelection', () => {
  it('drops bad keys and values', () => {
    expect(
      sanitizeSelection(products, {
        'cam-v4:white': 2,
        'cam-v4:purple': 1,
        'duo-cam-doorbell': 2.7,
        'battery-cam-pro:black': -1,
        microsd: 'x',
        'sense-hub': 0,
      }),
    ).toEqual({ 'cam-v4:white': 2, 'duo-cam-doorbell': 2 })
  })

  it('returns an empty selection for non-objects', () => {
    expect(sanitizeSelection(products, null)).toEqual({})
    expect(sanitizeSelection(products, 'oops')).toEqual({})
  })

  it('accepts every key in the seed', () => {
    for (const key of Object.keys(catalog.initialSelection)) expect(isValidKey(products, key)).toBe(true)
  })
})

describe('per-product maximum', () => {
  it('caps the plan at one', () => {
    const state = run(seed(), { type: 'increment', key: 'cam-unlimited' })
    expect(state.selection['cam-unlimited']).toBe(1)
  })

  it('clamps stored values to the product maximum', () => {
    expect(sanitizeSelection(products, { 'cam-unlimited': 5 })).toEqual({ 'cam-unlimited': 1 })
  })
})
