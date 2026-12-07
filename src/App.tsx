import { catalog } from './data/catalog'
import { formatPrice } from './lib/pricing'
import { SelectionProvider } from './state/SelectionProvider'
import { useReview } from './state/selectionContext'

function Placeholder() {
  const { totals } = useReview()
  return <p>Total: {formatPrice(totals.total)}</p>
}

export default function App() {
  return (
    <SelectionProvider catalog={catalog}>
      <main>
        <h1>Bundle Builder</h1>
        <Placeholder />
      </main>
    </SelectionProvider>
  )
}
