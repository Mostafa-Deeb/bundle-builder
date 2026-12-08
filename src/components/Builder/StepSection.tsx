import { useId } from 'react'
import { cx } from '../../lib/cx'
import { useSelectedCount } from '../../state/selectionContext'
import type { Product, Step } from '../../types/catalog'
import { ProductCard } from '../ProductCard/ProductCard'
import { Chevron, StepIcon } from './icons'
import styles from './StepSection.module.css'

interface Props {
  step: Step
  number: number
  total: number
  products: Product[]
  open: boolean
  onToggle: () => void
  next?: { title: string; onClick: () => void }
}

export function StepSection({ step, number, total, products, open, onToggle, next }: Props) {
  const id = useId()
  const headerId = `${id}-header`
  const panelId = `${id}-panel`
  const count = useSelectedCount(step.category)

  return (
    <section className={cx(styles.step, open && styles.open)} aria-labelledby={headerId}>
      <p className={styles.label}>
        Step {number} of {total}
      </p>

      <div className={styles.frame}>
        <h2 className={styles.heading}>
          <button
            id={headerId}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <StepIcon src={step.icon} className={styles.icon} />
            <span className={styles.title}>{step.title}</span>
            <span className={styles.state}>
              {/* Desktop shows the count on the open step only; the mobile design shows it on every step. */}
              <span className={styles.count}>{count} selected</span>
              <Chevron className={styles.chevron} />
            </span>
          </button>
        </h2>

        {/* Always rendered so the height can animate. While closed it is inert (no focus, no clicks)
            and hidden from assistive technology. */}
        <div className={styles.collapse}>
          <div className={styles.collapseInner}>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              aria-hidden={!open || undefined}
              inert={!open}
              className={styles.body}
            >
              <div className={styles.grid}>
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {next && (
                <button type="button" className={styles.next} onClick={next.onClick}>
                  Next: {next.title}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
