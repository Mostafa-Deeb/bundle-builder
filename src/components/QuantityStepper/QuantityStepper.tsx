import { cx } from '../../lib/cx'
import { MAX_QUANTITY } from '../../state/selection'
import styles from './QuantityStepper.module.css'

interface Props {
  quantity: number
  onIncrement: () => void
  onDecrement: () => void
  /** Used in the accessible names, e.g. "Wyze Cam v4, White". */
  label: string
  /** Fixed quantity: both buttons are disabled. */
  locked?: boolean
  max?: number
  /** Cards and review-panel lines use different stepper designs. */
  variant?: 'card' | 'panel'
}

/* 8px glyphs from the Figma "12/minus" and "12/add" icons. */
const Minus = () => (
  <svg viewBox="0 0 8 8" aria-hidden="true" className={styles.glyph}>
    <rect y="3.2" width="8" height="1.6" rx="0.8" />
  </svg>
)

const Plus = () => (
  <svg viewBox="0 0 8 8" aria-hidden="true" className={styles.glyph}>
    <rect y="3.2" width="8" height="1.6" rx="0.8" />
    <rect x="3.2" width="1.6" height="8" rx="0.8" />
  </svg>
)

export function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  label,
  locked = false,
  max = MAX_QUANTITY,
  variant = 'card',
}: Props) {
  return (
    <div
      className={cx(styles.stepper, styles[variant], locked && styles.locked)}
      role="group"
      aria-label={`Quantity, ${label}`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={onDecrement}
        disabled={locked || quantity <= 0}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus />
      </button>
      <output className={styles.value} aria-live="polite">
        {quantity}
      </output>
      <button
        type="button"
        className={styles.button}
        onClick={onIncrement}
        disabled={locked || quantity >= max}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus />
      </button>
    </div>
  )
}
