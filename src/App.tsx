import styles from './App.module.css'
import { Builder } from './components/Builder/Builder'
import { catalog } from './data/catalog'
import { formatPrice } from './lib/pricing'
import { SelectionProvider } from './state/SelectionProvider'
import { useReview } from './state/selectionContext'

/** Temporary until the review panel is built. */
function ReviewPlaceholder() {
  const { totals } = useReview()
  return (
    <aside className={styles.aside} aria-label="Your security system">
      <p>Total: {formatPrice(totals.total)}</p>
    </aside>
  )
}

export default function App() {
  return (
    <SelectionProvider catalog={catalog}>
      <main className={styles.layout}>
        <h1 className="sr-only">Build your security system</h1>
        <Builder />
        <ReviewPlaceholder />
      </main>
    </SelectionProvider>
  )
}
