import { useState } from 'react'
import styles from './App.module.css'
import { Builder } from './components/Builder/Builder'
import { ReviewPanel } from './components/ReviewPanel/ReviewPanel'
import { useCatalog } from './data/useCatalog'
import { loadSavedSystem } from './state/persistence'
import { SelectionProvider } from './state/SelectionProvider'
import type { Catalog } from './types/catalog'

function Shop({ catalog }: { catalog: Catalog }) {
  // Read once when the catalog arrives: a saved system replaces the seed.
  const [saved] = useState(() => loadSavedSystem(catalog))

  return (
    <SelectionProvider catalog={catalog} initialState={saved ?? undefined}>
      <main className={styles.layout}>
        <h1 className={styles.heading}>Let’s get started!</h1>
        <Builder />
        <ReviewPanel restored={saved !== null} />
      </main>
    </SelectionProvider>
  )
}

export default function App() {
  const catalog = useCatalog()

  if (catalog.status === 'ready') return <Shop catalog={catalog.catalog} />

  return (
    <main className={styles.status}>
      {catalog.status === 'loading' ? (
        <p role="status" className={styles.statusText}>
          <span className={styles.spinner} aria-hidden="true" />
          Loading your security system…
        </p>
      ) : (
        <div role="alert" className={styles.statusBox}>
          <p className={styles.statusText}>We couldn’t load the products. Check your connection and try again.</p>
          <button type="button" className={styles.retry} onClick={catalog.retry}>
            Try again
          </button>
        </div>
      )}
    </main>
  )
}
