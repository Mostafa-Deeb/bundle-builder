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
}

export function QuantityStepper({ quantity, onIncrement, onDecrement, label, locked = false }: Props) {
  return (
    <div className={styles.stepper} role="group" aria-label={`Quantity, ${label}`}>
      <button
        type="button"
        className={styles.button}
        onClick={onDecrement}
        disabled={locked || quantity <= 0}
        aria-label={`Decrease quantity of ${label}`}
      >
        <span aria-hidden="true">−</span>
      </button>
      <output className={styles.value} aria-live="polite">
        {quantity}
      </output>
      <button
        type="button"
        className={styles.button}
        onClick={onIncrement}
        disabled={locked || quantity >= MAX_QUANTITY}
        aria-label={`Increase quantity of ${label}`}
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  )
}
