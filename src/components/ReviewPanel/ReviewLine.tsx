import { useLineStepper } from '../../state/selectionContext'
import type { ReviewLine as Line } from '../../state/selection'
import { Price } from '../Price/Price'
import { ProductImage } from '../ProductImage/ProductImage'
import { QuantityStepper } from '../QuantityStepper/QuantityStepper'
import styles from './ReviewPanel.module.css'

interface Props {
  line: Line
  /** Show the color name, needed when two colors of one product are in the system. */
  showVariant: boolean
}

export function ReviewLine({ line, showVariant }: Props) {
  const { product, variant } = line
  const stepper = useLineStepper(line.key)
  const name = showVariant && variant ? `${product.title} (${variant.label})` : product.title
  const image = variant?.image ?? product.image

  return (
    <li className={styles.line}>
      <div className={styles.lineMain}>
        <span className={styles.thumb}>
          <ProductImage key={image} src={image} alt="" className={styles.thumbImage} />
        </span>
        <span className={styles.name}>{name}</span>
        <QuantityStepper
          variant="panel"
          quantity={stepper.quantity}
          onIncrement={stepper.increment}
          onDecrement={stepper.decrement}
          locked={stepper.locked}
          max={stepper.max}
          label={variant ? `${product.title}, ${variant.label}` : product.title}
        />
      </div>
      <Price tone="panel" price={line.price} compareAt={line.compareAt} />
    </li>
  )
}

/** The plan row has a logo and no stepper, as in the design. */
export function PlanLine({ line }: { line: Line }) {
  const { product } = line
  const accent = product.titleAccent
  const base = accent ? product.title.replace(accent, '').trim() : product.title

  return (
    <li className={styles.planLine}>
      <div className={styles.planName}>
        <img src={product.image} alt="" className={styles.planLogo} />
        <span>
          {base}
          {accent && <span className={styles.accent}> {accent}</span>}
        </span>
      </div>
      <Price tone="panel" price={line.price} compareAt={line.compareAt} monthly />
    </li>
  )
}
