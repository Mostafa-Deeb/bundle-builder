import { catalog } from './data/catalog'
import { computeTotals, formatPrice } from './lib/pricing'

export default function App() {
  const totals = computeTotals(catalog.products, catalog.initialSelection)
  return (
    <main>
      <h1>Bundle Builder</h1>
      <p>Seeded total: {formatPrice(totals.total)}</p>
    </main>
  )
}
