import { discountPercent } from '../../lib/pricing'
import { useProductCard } from '../../state/selectionContext'
import type { Product } from '../../types/catalog'
import { ColorChips } from '../ColorChips/ColorChips'
import { Price } from '../Price/Price'
import { ProductImage } from '../ProductImage/ProductImage'
import { QuantityStepper } from '../QuantityStepper/QuantityStepper'
import styles from './ProductCard.module.css'

export function ProductCard({ product }: { product: Product }) {
  const { variant, quantity, locked, increment, decrement, selectVariant } = useProductCard(product)
  const badge = discountPercent(product.price, product.compareAt)
  const image = variant?.image ?? product.image
  const label = variant ? `${product.title}, ${variant.label}` : product.title

  return (
    <article className={styles.card} data-selected={quantity > 0 || undefined} aria-label={product.title}>
      {badge !== null && <span className={styles.badge}>Save {badge}%</span>}

      <div className={styles.media}>
        <ProductImage key={image} src={image} alt={product.title} className={styles.image} />
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{product.title}</h3>

        {product.description && (
          <p className={styles.description}>
            {product.description}{' '}
            {product.learnMoreUrl && (
              <a className={styles.link} href={product.learnMoreUrl}>
                Learn More<span className="sr-only"> about {product.title}</span>
              </a>
            )}
          </p>
        )}

        {product.variants?.length ? (
          <ColorChips
            variants={product.variants}
            activeId={variant?.id}
            onSelect={selectVariant}
            productTitle={product.title}
          />
        ) : null}

        <div className={styles.footer}>
          <QuantityStepper
            quantity={quantity}
            onIncrement={increment}
            onDecrement={decrement}
            label={label}
            locked={locked}
          />
          <Price price={product.price} compareAt={product.compareAt} monthly={product.billing === 'monthly'} />
        </div>
      </div>
    </article>
  )
}
