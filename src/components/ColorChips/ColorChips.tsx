import type { Variant } from '../../types/catalog'
import { ProductImage } from '../ProductImage/ProductImage'
import styles from './ColorChips.module.css'

interface Props {
  variants: Variant[]
  activeId?: string
  onSelect: (variantId: string) => void
  productTitle: string
  /** The design only paints the active chip teal on selected cards. */
  highlightActive?: boolean
}

export function ColorChips({ variants, activeId, onSelect, productTitle, highlightActive = true }: Props) {
  return (
    <div
      className={styles.chips}
      role="group"
      aria-label={`Color, ${productTitle}`}
      data-highlight={highlightActive || undefined}
    >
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
