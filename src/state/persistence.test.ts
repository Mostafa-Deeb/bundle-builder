import { afterEach, describe, expect, it, vi } from 'vitest'
import { catalog } from '../data/catalog'
import { loadSavedSystem, saveSystem, STORAGE_KEY } from './persistence'
import { initialSelectionState } from './selection'

const store = (value: unknown) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value))

describe('persistence', () => {
  afterEach(() => vi.restoreAllMocks())

  it('round-trips quantities and selected colors', () => {
    const state = {
      selection: { 'cam-v4:white': 1, 'cam-v4:black': 3, 'duo-cam-doorbell': 2 },
      activeVariants: { 'cam-v4': 'black' },
    }
    expect(saveSystem(state)).toBe(true)
    expect(loadSavedSystem(catalog)).toEqual(state)
  })

  it('returns null when nothing is saved', () => {
    expect(loadSavedSystem(catalog)).toBeNull()
  })

  it('returns null for corrupted or old data', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadSavedSystem(catalog)).toBeNull()

    store({ version: 0, selection: { 'cam-v4:white': 1 } })
    expect(loadSavedSystem(catalog)).toBeNull()
  })

  it('drops products, colors and quantities that no longer fit the catalog', () => {
    store({
      version: 1,
      selection: { 'cam-v4:white': 2, 'cam-v4:purple': 1, 'gone-product': 4, 'cam-unlimited': 3, 'microsd-256': -2 },
      activeVariants: { 'cam-v4': 'purple', 'cam-pan-v3': 'black', 'duo-cam-doorbell': 'white' },
    })
    expect(loadSavedSystem(catalog)).toEqual({
      selection: { 'cam-v4:white': 2, 'cam-unlimited': 1 },
      activeVariants: { 'cam-pan-v3': 'black' },
    })
  })

  it('keeps an empty system empty', () => {
    saveSystem({ selection: {}, activeVariants: {} })
    expect(loadSavedSystem(catalog)).toEqual({ selection: {}, activeVariants: {} })
  })

  it('reports failure when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })
    expect(saveSystem(initialSelectionState(catalog))).toBe(false)
  })

  it('treats unreadable storage as nothing saved', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('SecurityError')
    })
    expect(loadSavedSystem(catalog)).toBeNull()
  })
})
