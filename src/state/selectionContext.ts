import { createContext, use, useMemo } from 'react'
import { computeTotals } from '../lib/pricing'
import type { Catalog, Category, Product } from '../types/catalog'
import {
  activeVariantOf,
  cardKeyOf,
  quantityOf,
  reviewGroups,
  selectedCount,
  type SelectionAction,
  type SelectionState,
} from './selection'

export interface SelectionContextValue {
  catalog: Catalog
  state: SelectionState
  dispatch: (action: SelectionAction) => void
}

export const SelectionContext = createContext<SelectionContextValue | null>(null)

export function useSelection(): SelectionContextValue {
  const value = use(SelectionContext)
  if (!value) throw new Error('useSelection must be used inside <SelectionProvider>')
  return value
}

/** What a product card needs: the active variant and the stepper bound to it. */
export function useProductCard(product: Product) {
  const { state, dispatch } = useSelection()
  const variant = activeVariantOf(state, product)
  const key = cardKeyOf(state, product)
  return {
    key,
    variant,
    quantity: quantityOf(state, key),
    locked: Boolean(product.locked),
    increment: () => dispatch({ type: 'increment', key }),
    decrement: () => dispatch({ type: 'decrement', key }),
    selectVariant: (variantId: string) =>
      dispatch({ type: 'selectVariant', productId: product.id, variantId }),
  }
}

/** A stepper for one line of the review panel. Edits the same state as the card. */
export function useLineStepper(key: string) {
  const { state, dispatch } = useSelection()
  return {
    quantity: quantityOf(state, key),
    increment: () => dispatch({ type: 'increment', key }),
    decrement: () => dispatch({ type: 'decrement', key }),
  }
}

export function useSelectedCount(category: Category): number {
  const { catalog, state } = useSelection()
  return selectedCount(catalog.products, state.selection, category)
}

export function useReview() {
  const { catalog, state } = useSelection()
  return useMemo(
    () => ({
      groups: reviewGroups(catalog.products, state.selection),
      totals: computeTotals(catalog.products, state.selection),
    }),
    [catalog.products, state.selection],
  )
}
