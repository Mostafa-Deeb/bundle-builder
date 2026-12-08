import styles from './App.module.css'
import { Builder } from './components/Builder/Builder'
import { ReviewPanel } from './components/ReviewPanel/ReviewPanel'
import { catalog } from './data/catalog'
import { SelectionProvider } from './state/SelectionProvider'

export default function App() {
  return (
    <SelectionProvider catalog={catalog}>
      <main className={styles.layout}>
        <h1 className={styles.heading}>Let’s get started!</h1>
        <Builder />
        <ReviewPanel />
      </main>
    </SelectionProvider>
  )
}
