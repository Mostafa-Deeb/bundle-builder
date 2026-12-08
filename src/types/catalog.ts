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
  /** Part of the title shown in the accent color in the review panel (e.g. "Unlimited"). */
  titleAccent?: string
  description?: string
  image: string
  /** "icon" shows a small logo in a tile on the card instead of stretching it like a photo. */
  imageStyle?: 'photo' | 'icon'
  learnMoreUrl?: string
  price: number
  compareAt?: number | null
  /** Recurring price, shown with a "/mo" suffix. */
  billing?: 'monthly'
  /** Quantity is fixed (e.g. the required Sense Hub). Both stepper buttons are disabled. */
  locked?: boolean
  /** Per-product cap below the global maximum (e.g. one plan per system). */
  maxQuantity?: number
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
  shipping: { label: string; icon: string; price: number; compareAt: number }
  /** "as low as $X/mo" is the live total split over this many months. */
  financing: { months: number }
  /** Title and text appear beside the badge in the tablet layout only. */
  guarantee: { image: string; alt: string; title: string; text: string }
  initialSelection: Selection
}
