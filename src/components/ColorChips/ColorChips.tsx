import type { Variant } from '../../types/catalog'
import { ProductImage } from '../ProductImage/ProductImage'
import styles from './ColorChips.module.css'

interface Props {
  variants: Variant[]
  activeId?: string
  onSelect: (variantId: string) => void
  productTitle: string
}

export function ColorChips({ variants, activeId, onSelect, productTitle }: Props) {
  return (
    <div className={styles.chips} role="group" aria-label={`Color, ${productTitle}`}>
      {variants.map((variant) => (
        <button
          key={variant.id}
          type="button"
          className={styles.chip}
          aria-pressed={variant.id === activeId}
          onClick={() => onSelect(variant.id)}
        >
          <ProductImage key={variant.swatch} src={variant.swatch} alt="" className={styles.swatch} />
          {variant.label}
        </button>
      ))}
    </div>
  )
}
