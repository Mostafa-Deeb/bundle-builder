import { useMemo, useState } from 'react'
import { useSelection } from '../../state/selectionContext'
import type { Product } from '../../types/catalog'
import styles from './Builder.module.css'
import { StepSection } from './StepSection'

/** Matches --accordion-duration in StepSection.module.css. */
const ACCORDION_MS = 280

export function Builder() {
  const { catalog } = useSelection()
  const { steps, products } = catalog
  const [openId, setOpenId] = useState<string | null>(steps[0]?.id ?? null)

  const productsByCategory = useMemo(() => {
    const map = new Map<string, Product[]>()
    for (const product of products) {
      map.set(product.category, [...(map.get(product.category) ?? []), product])
    }
    return map
  }, [products])

  const openStep = (id: string) => {
    setOpenId(id)
    // Wait for the collapse/expand animation to settle, then scroll only if the step is out of view.
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(
      () =>
        document
          .getElementById(`step-${id}`)
          ?.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' }),
      reduceMotion ? 0 : ACCORDION_MS,
    )
  }

  return (
    <div className={styles.builder}>
      {steps.map((step, index) => {
        const nextStep = steps[index + 1]
        return (
          <div key={step.id} id={`step-${step.id}`} className={styles.anchor}>
            <StepSection
              step={step}
              number={index + 1}
              total={steps.length}
              products={productsByCategory.get(step.category) ?? []}
              open={openId === step.id}
              onToggle={() => setOpenId(openId === step.id ? null : step.id)}
              next={nextStep && { title: nextStep.title, onClick: () => openStep(nextStep.id) }}
            />
          </div>
        )
      })}
    </div>
  )
}
