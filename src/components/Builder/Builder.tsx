import { useMemo, useState } from 'react'
import { useSelection } from '../../state/selectionContext'
import type { Product } from '../../types/catalog'
import styles from './Builder.module.css'
import { StepSection } from './StepSection'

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
    // Bring the newly opened step into view once it has rendered.
    requestAnimationFrame(() =>
      document.getElementById(`step-${id}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }),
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
