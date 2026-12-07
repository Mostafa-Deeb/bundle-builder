import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import type { Product } from '../types/catalog'
import { SelectionProvider } from './SelectionProvider'
import { useLineStepper, useProductCard, useReview, useSelectedCount } from './selectionContext'

const wrapper = ({ children }: { children: ReactNode }) => (
  <SelectionProvider catalog={catalog}>{children}</SelectionProvider>
)
const product = (id: string) => catalog.products.find((p) => p.id === id) as Product

function useHarness(cardId: string) {
  const card = useProductCard(product(cardId))
  return {
    card,
    line: useLineStepper(card.key),
    review: useReview(),
    camerasSelected: useSelectedCount('cameras'),
  }
}

describe('SelectionProvider', () => {
  it('loads with the seeded system', () => {
    const { result } = renderHook(() => useHarness('cam-pan-v3'), { wrapper })
    expect(result.current.card.quantity).toBe(2)
    expect(result.current.camerasSelected).toBe(2)
    expect(result.current.review.totals.total).toBe(209.87)
  })

  it('keeps the card and the review line in sync', () => {
    const { result } = renderHook(() => useHarness('cam-pan-v3'), { wrapper })

    act(() => result.current.line.increment())
    expect(result.current.card.quantity).toBe(3)

    act(() => result.current.card.decrement())
    expect(result.current.line.quantity).toBe(2)
    expect(result.current.review.totals.total).toBe(209.87)
  })

  it('updates the count, lines and total when a new camera is added', () => {
    const { result } = renderHook(() => useHarness('duo-cam-doorbell'), { wrapper })

    act(() => result.current.card.increment())

    expect(result.current.camerasSelected).toBe(3)
    expect(result.current.review.groups[0].lines.map((l) => l.key)).toContain('duo-cam-doorbell')
    expect(result.current.review.totals.total).toBe(279.85)
  })

  it('removes the line from the review when it goes to zero', () => {
    const { result } = renderHook(() => useHarness('cam-v4'), { wrapper })

    act(() => result.current.line.decrement())

    expect(result.current.card.quantity).toBe(0)
    expect(result.current.camerasSelected).toBe(1)
    expect(result.current.review.groups[0].lines.map((l) => l.key)).toEqual(['cam-pan-v3:white'])
  })

  it('switching variants keeps the previous variant in the review', () => {
    const { result } = renderHook(() => useHarness('cam-v4'), { wrapper })

    act(() => result.current.card.selectVariant('black'))
    expect(result.current.card.quantity).toBe(0)

    act(() => result.current.card.increment())
    const cameraKeys = result.current.review.groups[0].lines.map((l) => l.key)
    expect(cameraKeys).toEqual(['cam-v4:white', 'cam-v4:black', 'cam-pan-v3:white'])
    expect(result.current.camerasSelected).toBe(2)
  })
})
