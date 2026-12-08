import { useState } from 'react'
import { formatPrice, productIdOf } from '../../lib/pricing'
import { useReview, useSelection } from '../../state/selectionContext'
import type { ReviewGroup } from '../../state/selection'
import { useSaveSystem } from '../../state/useSaveSystem'
import { Price } from '../Price/Price'
import { PlanLine, ReviewLine } from './ReviewLine'
import styles from './ReviewPanel.module.css'

interface Props {
  /** The page loaded a saved system, so greet the shopper. */
  restored?: boolean
}

function Group({ group }: { group: ReviewGroup }) {
  const counts = new Map<string, number>()
  for (const line of group.lines) {
    const id = productIdOf(line.key)
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }

  return (
    <section className={styles.group} aria-label={group.label}>
      <h3 className={styles.groupLabel}>
        {group.mobileLabel ? (
          <>
            <span className={styles.desktopOnly}>{group.label}</span>
            <span className={styles.mobileOnly}>{group.mobileLabel}</span>
          </>
        ) : (
          group.label
        )}
      </h3>
      <ul className={styles.lines}>
        {group.lines.map((line) =>
          line.product.billing === 'monthly' ? (
            <PlanLine key={line.key} line={line} />
          ) : (
            <ReviewLine key={line.key} line={line} showVariant={(counts.get(productIdOf(line.key)) ?? 0) > 1} />
          ),
        )}
      </ul>
    </section>
  )
}

export function ReviewPanel({ restored = false }: Props) {
  const { catalog } = useSelection()
  const { groups, totals, monthlyPayment } = useReview()
  const { save, message: saveMessage } = useSaveSystem(restored)
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const { shipping, guarantee } = catalog

  return (
    <aside className={styles.panel} aria-labelledby="review-title">
      <p className={styles.eyebrow}>Review</p>

      {/* Two parts: the system (title + groups) and the summary. Side by side on tablet (Frame 1736). */}
      <div className={styles.inner}>
        <div className={styles.details}>
          <header className={styles.header}>
            <h2 id="review-title" className={styles.title}>
              Your security system
            </h2>
            <p className={styles.subtitle}>
              Review your personalized protection system designed to keep what matters most safe.
            </p>
          </header>

          <div className={styles.groups}>
            {groups.length === 0 && <p className={styles.empty}>Your system is empty. Add a camera to get started.</p>}
            {groups.map((group) => (
              <Group key={group.category} group={group} />
            ))}

            <div className={styles.group}>
              <div className={styles.line}>
                <div className={styles.lineMain}>
                  <span className={styles.thumb}>
                    <img src={shipping.icon} alt="" className={styles.shippingIcon} />
                  </span>
                  <span className={styles.name}>{shipping.label}</span>
                </div>
                <Price tone="panel" price={shipping.price} compareAt={shipping.compareAt} />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.summary}>
          <div className={styles.totalsRow}>
            <img src={guarantee.image} alt={guarantee.alt} className={styles.badge} width={78} height={78} />
            {/* Only the tablet design (Frame 1736) shows this text beside the badge. */}
            <div className={styles.guarantee}>
              <p className={styles.guaranteeTitle}>{guarantee.title}</p>
              <p className={styles.guaranteeText}>{guarantee.text}</p>
            </div>
            <div className={styles.totals}>
              <span className={styles.pill}>as low as {formatPrice(monthlyPayment)}/mo</span>
              <p className={styles.amounts}>
                {totals.compareAtTotal > totals.total && (
                  <s className={styles.compareTotal}>
                    <span className="sr-only">Original total </span>
                    {formatPrice(totals.compareAtTotal)}
                  </s>
                )}
                <span className={styles.total}>
                  <span className="sr-only">Total </span>
                  {formatPrice(totals.total)}
                </span>
              </p>
            </div>
          </div>

          <div className={styles.checkout}>
            {totals.savings > 0 && (
              <p className={styles.congrats}>
                Congrats! You’re saving {formatPrice(totals.savings)} on your security bundle!
              </p>
            )}
            <button
              type="button"
              className={styles.checkoutButton}
              disabled={groups.length === 0}
              onClick={() => setCheckoutMessage('Checkout isn’t part of this prototype, but your system is ready.')}
            >
              Checkout
            </button>
            <p className={styles.status} role="status">
              {checkoutMessage}
            </p>
          </div>

          <button type="button" className={styles.saveLink} onClick={save}>
            Save my system for later
          </button>
          <p className={styles.status} role="status">
            {saveMessage}
          </p>
        </div>
      </div>
    </aside>
  )
}
