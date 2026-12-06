export type Category = 'cameras' | 'plan' | 'sensors' | 'accessories'

export interface Variant {
  id: string
  label: string
  /** Small thumbnail shown inside the color chip. */
  swatch: string
  /** Product image for this variant. Falls back to the product image. */
  image?: string
}

export interface Product {
  id: string
  category: Category
  title: string
  description?: string
  image: string
  learnMoreUrl?: string
  price: number
  compareAt?: number | null
  /** Recurring price, shown with a "/mo" suffix. */
  billing?: 'monthly'
  /** Quantity is fixed (e.g. the required Sense Hub). Both stepper buttons are disabled. */
  locked?: boolean
  variants?: Variant[]
}

export interface Step {
  id: string
  title: string
  icon: string
  category: Category
}

/** Key is `productId` or `productId:variantId`, value is the quantity. */
export type Selection = Record<string, number>

export interface Catalog {
  steps: Step[]
  products: Product[]
  shipping: { label: string; price: number; compareAt: number }
  financing: { text: string }
  guarantee: { title: string; text: string }
  initialSelection: Selection
}
