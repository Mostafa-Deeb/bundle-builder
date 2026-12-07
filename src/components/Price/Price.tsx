import { cx } from '../../lib/cx'
import { formatPrice } from '../../lib/pricing'
import styles from './Price.module.css'

interface Props {
  price: number
  compareAt?: number | null
  monthly?: boolean
  /** Cards use a red struck price; the review panel uses grey and purple. */
  tone?: 'card' | 'panel'
}

export function Price({ price, compareAt, monthly = false, tone = 'card' }: Props) {
  const suffix = monthly ? '/mo' : ''
  const showCompare = compareAt != null && compareAt > price
  return (
    <div className={cx(styles.price, styles[tone])}>
      {showCompare && (
        <s className={styles.compare}>
          <span className="sr-only">Original price </span>
          {formatPrice(compareAt)}
          {suffix}
        </s>
      )}
      <span className={styles.current}>
        {showCompare && <span className="sr-only">Now </span>}
        {price === 0 ? 'FREE' : `${formatPrice(price)}${suffix}`}
      </span>
    </div>
  )
}
