import { lineKey, productIdOf } from '../lib/pricing'
import type { Catalog, Category, Product, Selection, Variant } from '../types/catalog'

export const MAX_QUANTITY = 99

export interface SelectionState {
  /** Quantity per line: `productId` or `productId:variantId`. Lines at 0 are removed. */
  selection: Selection
  /** The variant each card's stepper is bound to. Missing means the first variant. */
  activeVariants: Record<string, string>
}

export type SelectionAction =
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'increment'; key: string }
  | { type: 'decrement'; key: string }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'replace'; state: SelectionState }

/** A key is valid when its product exists and the variant part matches the product's options. */
export function isValidKey(products: Product[], key: string): boolean {
  const [productId, variantId, ...rest] = key.split(':')
  if (rest.length) return false
  const product = products.find((p) => p.id === productId)
  if (!product) return false
  const variants = product.variants ?? []
  if (variants.length === 0) return variantId === undefined
  return variants.some((v) => v.id === variantId)
}

const clamp = (n: number, max = MAX_QUANTITY) => Math.min(max, Math.max(0, Math.trunc(n)))

/** The highest quantity a product allows. */
export const maxQuantityOf = (product?: Product) => Math.min(product?.maxQuantity ?? MAX_QUANTITY, MAX_QUANTITY)

/** Drops invalid keys and bad quantities. Used for the seed and for anything read from storage. */
export function sanitizeSelection(products: Product[], raw: unknown): Selection {
  if (!raw || typeof raw !== 'object') return {}
  const byId = new Map(products.map((p) => [p.id, p]))
  const clean: Selection = {}
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value !== 'number' || !Number.isFinite(value) || !isValidKey(products, key)) continue
    const quantity = clamp(value, maxQuantityOf(byId.get(productIdOf(key))))
    if (quantity > 0) clean[key] = quantity
  }
  return clean
}

export function initialSelectionState(catalog: Catalog): SelectionState {
  return {
    selection: sanitizeSelection(catalog.products, catalog.initialSelection),
    activeVariants: {},
  }
}

export function createSelectionReducer(products: Product[]) {
  const byId = new Map(products.map((p) => [p.id, p]))

  function setQuantity(state: SelectionState, key: string, quantity: number): SelectionState {
    const product = byId.get(productIdOf(key))
    if (!isValidKey(products, key) || product?.locked) return state
    const next = clamp(quantity, maxQuantityOf(product))
    const current = state.selection[key] ?? 0
    if (next === current) return state
    const selection = { ...state.selection }
    if (next === 0) delete selection[key]
    else selection[key] = next
    return { ...state, selection }
  }

  return function selectionReducer(state: SelectionState, action: SelectionAction): SelectionState {
    switch (action.type) {
      case 'setQuantity':
        return setQuantity(state, action.key, action.quantity)
      case 'increment':
        return setQuantity(state, action.key, (state.selection[action.key] ?? 0) + 1)
      case 'decrement':
        return setQuantity(state, action.key, (state.selection[action.key] ?? 0) - 1)
      case 'selectVariant': {
        const product = byId.get(action.productId)
        const exists = product?.variants?.some((v) => v.id === action.variantId)
        if (!exists || state.activeVariants[action.productId] === action.variantId) return state
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        }
      }
      case 'replace':
        return action.state
    }
  }
}

// Selectors

export function activeVariantOf(state: SelectionState, product: Product): Variant | undefined {
  const variants = product.variants ?? []
  return variants.find((v) => v.id === state.activeVariants[product.id]) ?? variants[0]
}

/** The line a product card's stepper reads and edits. */
export const cardKeyOf = (state: SelectionState, product: Product) =>
  lineKey(product.id, activeVariantOf(state, product)?.id)

export const quantityOf = (state: SelectionState, key: string) => state.selection[key] ?? 0

/** Distinct products with any quantity in a category. Two colors of one camera count once. */
export function selectedCount(products: Product[], selection: Selection, category: Category): number {
  const inCategory = new Set(products.filter((p) => p.category === category).map((p) => p.id))
  const chosen = new Set<string>()
  for (const [key, quantity] of Object.entries(selection)) {
    const id = productIdOf(key)
    if (quantity > 0 && inCategory.has(id)) chosen.add(id)
  }
  return chosen.size
}

export interface ReviewLine {
  key: string
  product: Product
  variant?: Variant
  quantity: number
  /** Line amount (unit price × quantity). */
  price: number
  /** Line compare-at amount, or null when the product has no compare-at price. */
  compareAt: number | null
}

export interface ReviewGroup {
  category: Category
  label: string
  /** The mobile design uses a longer label for some groups. */
  mobileLabel?: string
  lines: ReviewLine[]
}

/** Panel order from the design. It differs from the step order. */
export const REVIEW_GROUPS: { category: Category; label: string; mobileLabel?: string }[] = [
  { category: 'cameras', label: 'Cameras' },
  { category: 'sensors', label: 'Sensors' },
  { category: 'accessories', label: 'Accessories' },
  { category: 'plan', label: 'Plan', mobileLabel: 'Home monitoring plan' },
]

const times = (unit: number, quantity: number) => (Math.round(unit * 100) * quantity) / 100

/** Every line with a quantity above zero, grouped and ordered like the catalog. Empty groups are left out. */
export function reviewGroups(products: Product[], selection: Selection): ReviewGroup[] {
  return REVIEW_GROUPS.map(({ category, label, mobileLabel }) => {
    const lines: ReviewLine[] = []
    for (const product of products) {
      if (product.category !== category) continue
      const options = product.variants?.length ? product.variants : [undefined]
      for (const variant of options) {
        const key = lineKey(product.id, variant?.id)
        const quantity = selection[key] ?? 0
        if (quantity <= 0) continue
        lines.push({
          key,
          product,
          variant,
          quantity,
          price: times(product.price, quantity),
          compareAt: product.compareAt ? times(product.compareAt, quantity) : null,
        })
      }
    }
    return { category, label, mobileLabel, lines }
  }).filter((group) => group.lines.length > 0)
}
