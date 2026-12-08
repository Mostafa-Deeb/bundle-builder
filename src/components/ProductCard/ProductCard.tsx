import { cx } from '../../lib/cx'
import { discountPercent } from '../../lib/pricing'
import { useProductCard } from '../../state/selectionContext'
import type { Product } from '../../types/catalog'
import { ColorChips } from '../ColorChips/ColorChips'
import { Price } from '../Price/Price'
import { ProductImage } from '../ProductImage/ProductImage'
import { QuantityStepper } from '../QuantityStepper/QuantityStepper'
import styles from './ProductCard.module.css'

export function ProductCard({ product }: { product: Product }) {
  const { variant, quantity, max, locked, increment, decrement, selectVariant } = useProductCard(product)
  const badge = discountPercent(product.price, product.compareAt)
  const image = variant?.image ?? product.image
  const label = variant ? `${product.title}, ${variant.label}` : product.title

  return (
    <article className={styles.card} data-selected={quantity > 0 || undefined} aria-label={product.title}>
      {/* In Figma the badge is a child of the image, pinned to its top-left corner. */}
      <div className={cx(styles.media, product.imageStyle === 'icon' && styles.iconMedia)}>
        <ProductImage key={image} src={image} alt={product.title} className={styles.image} />
        {badge !== null && <span className={styles.badge}>Save {badge}%</span>}
      </div>

      <div className={styles.content}>
        <div className={styles.text}>
          <h3 className={styles.title}>{product.title}</h3>
          {product.description && (
            <p className={styles.description}>
              {product.description}{' '}
              {product.learnMoreUrl && (
                <a
                  className={styles.link}
                  href={product.learnMoreUrl}
                  // "#" is a placeholder in the data: don't jump to the top of the page.
                  onClick={product.learnMoreUrl === '#' ? (event) => event.preventDefault() : undefined}
                >
                  Learn More<span className="sr-only"> about {product.title}</span>
                </a>
              )}
            </p>
          )}
        </div>

        {product.variants?.length ? (
          <ColorChips
            variants={product.variants}
            activeId={variant?.id}
            onSelect={selectVariant}
            productTitle={product.title}
            highlightActive={quantity > 0}
          />
        ) : null}

        <div className={styles.footer}>
          <QuantityStepper
            quantity={quantity}
            onIncrement={increment}
            onDecrement={decrement}
            label={label}
            locked={locked}
            max={max}
          />
          <Price price={product.price} compareAt={product.compareAt} monthly={product.billing === 'monthly'} />
        </div>
      </div>
    </article>
  )
}
