import { useMemo, useReducer, type ReactNode } from 'react'
import type { Catalog } from '../types/catalog'
import { createSelectionReducer, initialSelectionState, type SelectionState } from './selection'
import { SelectionContext } from './selectionContext'

interface Props {
  catalog: Catalog
  /** Overrides the catalog seed, e.g. with a saved system. */
  initialState?: SelectionState
  children: ReactNode
}

export function SelectionProvider({ catalog, initialState, children }: Props) {
  const reducer = useMemo(() => createSelectionReducer(catalog.products), [catalog.products])
  const [state, dispatch] = useReducer(reducer, catalog, (c) => initialState ?? initialSelectionState(c))
  const value = useMemo(() => ({ catalog, state, dispatch }), [catalog, state])
  return <SelectionContext value={value}>{children}</SelectionContext>
}
