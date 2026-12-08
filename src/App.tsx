import { useState } from 'react'
import styles from './App.module.css'
import { Builder } from './components/Builder/Builder'
import { ReviewPanel } from './components/ReviewPanel/ReviewPanel'
import { catalog } from './data/catalog'
import { loadSavedSystem } from './state/persistence'
import { SelectionProvider } from './state/SelectionProvider'

export default function App() {
  // Read once on mount: a saved system replaces the seed.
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
