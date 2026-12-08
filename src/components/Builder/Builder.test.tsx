import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { catalog } from '../../data/catalog'
import { SelectionProvider } from '../../state/SelectionProvider'
import { Builder } from './Builder'

function setup() {
  const user = userEvent.setup()
  render(
    <SelectionProvider catalog={catalog}>
      <Builder />
    </SelectionProvider>,
  )
  return { user }
}

const stepButton = (name: RegExp) => screen.getByRole('button', { name })
const card = (title: string) => screen.getByRole('article', { name: title })

describe('Builder accordion', () => {
  it('opens Step 1 on load with the seeded count', () => {
    setup()
    expect(stepButton(/^choose your cameras/i)).toHaveAttribute('aria-expanded', 'true')
    expect(stepButton(/^choose your cameras/i)).toHaveTextContent('2 selected')
    for (const name of [/^choose your plan/i, /^choose your sensors/i, /^add extra protection/i]) {
      expect(stepButton(name)).toHaveAttribute('aria-expanded', 'false')
    }
    expect(screen.getAllByRole('article')).toHaveLength(5)
  })

  it('shows "STEP X OF 4" for every step', () => {
    setup()
    for (const n of [1, 2, 3, 4]) expect(screen.getByText(`Step ${n} of 4`)).toBeInTheDocument()
  })

  it('moves to the next step with the Next button', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
    expect(stepButton(/^choose your cameras/i)).toHaveAttribute('aria-expanded', 'false')
    expect(stepButton(/^choose your plan/i)).toHaveAttribute('aria-expanded', 'true')
    expect(card('Cam Unlimited')).toBeInTheDocument()
  })

  it('collapses the open step when its header is clicked', async () => {
    const { user } = setup()
    await user.click(stepButton(/^choose your cameras/i))
    expect(stepButton(/^choose your cameras/i)).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('has no Next button on the last step', async () => {
    const { user } = setup()
    await user.click(stepButton(/^add extra protection/i))
    expect(screen.queryByRole('button', { name: /^next:/i })).not.toBeInTheDocument()
  })
})

describe('Product cards', () => {
  it('renders the seeded selected state', () => {
    setup()
    expect(card('Wyze Cam v4')).toHaveAttribute('data-selected')
    expect(card('Wyze Cam Pan v3')).toHaveAttribute('data-selected')
    expect(card('Wyze Cam Floodlight v2')).not.toHaveAttribute('data-selected')
  })

  it('shows badges only for discounted products', () => {
    setup()
    expect(within(card('Wyze Cam v4')).getByText('Save 22%')).toBeInTheDocument()
    expect(within(card('Wyze Cam Pan v3')).getByText('Save 12%')).toBeInTheDocument()
    expect(within(card('Wyze Duo Cam Doorbell')).queryByText(/save/i)).not.toBeInTheDocument()
  })

  it('has no color chips for products without variants', () => {
    setup()
    expect(within(card('Wyze Duo Cam Doorbell')).queryByRole('group', { name: /color/i })).not.toBeInTheDocument()
    expect(within(card('Wyze Cam v4')).getAllByRole('button', { pressed: false })).toHaveLength(2)
  })

  it('selects a card and updates the step count when its quantity goes above zero', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Duo Cam Doorbell' }))
    expect(card('Wyze Duo Cam Doorbell')).toHaveAttribute('data-selected')
    expect(stepButton(/^choose your cameras/i)).toHaveTextContent('3 selected')
  })

  it('binds the stepper to the selected color', async () => {
    const { user } = setup()
    const floodlight = card('Wyze Cam Floodlight v2')
    const inc = () => user.click(within(floodlight).getByRole('button', { name: /increase/i }))
    const value = () => within(floodlight).getByRole('status')

    await inc()
    await inc()
    expect(value()).toHaveTextContent('2')

    await user.click(within(floodlight).getByRole('button', { name: 'Black' }))
    expect(within(floodlight).getByRole('button', { name: 'Black' })).toHaveAttribute('aria-pressed', 'true')
    expect(value()).toHaveTextContent('0')

    await user.click(within(floodlight).getByRole('button', { name: 'White' }))
    expect(value()).toHaveTextContent('2')
  })

  it('disables the minus button at zero', () => {
    setup()
    expect(screen.getByRole('button', { name: 'Decrease quantity of Wyze Duo Cam Doorbell' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Decrease quantity of Wyze Cam v4, White' })).toBeEnabled()
  })

  it('locks the required Sense Hub', async () => {
    const { user } = setup()
    await user.click(stepButton(/^choose your sensors/i))
    const hub = card('Wyze Sense Hub (Required)')
    for (const button of within(hub).getAllByRole('button')) expect(button).toBeDisabled()
    expect(within(hub).getByText('FREE')).toBeInTheDocument()
  })

  it('shows monthly pricing for the plan', async () => {
    const { user } = setup()
    await user.click(stepButton(/^choose your plan/i))
    expect(within(card('Cam Unlimited')).getByText('$9.99/mo')).toBeInTheDocument()
  })

  it('keeps the page in place when a placeholder Learn More link is clicked', async () => {
    const { user } = setup()
    const link = within(card('Wyze Cam v4')).getAllByRole('link')[0]
    const before = window.location.href
    await user.click(link)
    expect(window.location.href).toBe(before)
  })
})
