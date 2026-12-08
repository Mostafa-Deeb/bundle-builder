import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/renderApp'

async function setup() {
  const user = userEvent.setup()
  await renderApp()
  const panel = screen.getByRole('complementary', { name: 'Your security system' })
  return { user, panel }
}

const group = (panel: HTMLElement, name: string) => within(panel).getByRole('region', { name })
const card = (title: string) => screen.getByRole('article', { name: title })

describe('ReviewPanel', () => {
  it('shows the seeded system grouped like the design', async () => {
    const { panel } = await setup()
    const labels = within(panel)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(labels).toEqual(['Cameras', 'Sensors', 'Accessories', 'PlanHome monitoring plan'])
    expect(within(group(panel, 'Cameras')).getAllByRole('listitem')).toHaveLength(2)
    expect(within(group(panel, 'Sensors')).getByText('Wyze Sense Hub (Required)')).toBeInTheDocument()
  })

  it('shows totals, savings and a financing line from the live total', async () => {
    const { panel } = await setup()
    expect(within(panel).getByText('$209.87')).toBeInTheDocument()
    expect(within(panel).getByText('$260.79')).toBeInTheDocument()
    expect(within(panel).getByText('Congrats! You’re saving $50.92 on your security bundle!')).toBeInTheDocument()
    expect(within(panel).getByText('as low as $17.49/mo')).toBeInTheDocument()
  })

  it('keeps panel steppers and card steppers in sync', async () => {
    const { user, panel } = await setup()
    const cameras = group(panel, 'Cameras')
    await user.click(within(cameras).getByRole('button', { name: 'Increase quantity of Wyze Cam Pan v3, White' }))

    expect(within(card('Wyze Cam Pan v3')).getByRole('status')).toHaveTextContent('3')
    expect(within(panel).getByText('$244.85')).toBeInTheDocument()

    await user.click(within(card('Wyze Cam Pan v3')).getByRole('button', { name: /decrease/i }))
    expect(within(cameras).getAllByRole('status')[1]).toHaveTextContent('2')
  })

  it('adds a line when a new product is added and removes it at zero', async () => {
    const { user, panel } = await setup()
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Duo Cam Doorbell' }))
    const cameras = group(panel, 'Cameras')
    expect(within(cameras).getByText('Wyze Duo Cam Doorbell')).toBeInTheDocument()

    await user.click(within(cameras).getByRole('button', { name: 'Decrease quantity of Wyze Duo Cam Doorbell' }))
    expect(within(cameras).queryByText('Wyze Duo Cam Doorbell')).not.toBeInTheDocument()
  })

  it('shows each color as its own line and names them only when both are present', async () => {
    const { user, panel } = await setup()
    const v4 = card('Wyze Cam v4')
    await user.click(within(v4).getByRole('button', { name: 'Black' }))
    await user.click(within(v4).getByRole('button', { name: /increase/i }))

    const cameras = group(panel, 'Cameras')
    expect(within(cameras).getByText('Wyze Cam v4 (White)')).toBeInTheDocument()
    expect(within(cameras).getByText('Wyze Cam v4 (Black)')).toBeInTheDocument()
    expect(within(cameras).getByText('Wyze Cam Pan v3')).toBeInTheDocument()
  })

  it('drops an empty group', async () => {
    const { user, panel } = await setup()
    await user.click(screen.getByRole('button', { name: /^add extra protection/i }))
    const sd = card('Wyze MicroSD Card (256GB)')
    await user.click(within(sd).getByRole('button', { name: /decrease/i }))
    await user.click(within(sd).getByRole('button', { name: /decrease/i }))
    expect(within(panel).queryByRole('region', { name: 'Accessories' })).not.toBeInTheDocument()
  })

  it('locks the Sense Hub line and shows it as free', async () => {
    const { panel } = await setup()
    const sensors = group(panel, 'Sensors')
    for (const name of [/decrease quantity of wyze sense hub/i, /increase quantity of wyze sense hub/i]) {
      expect(within(sensors).getByRole('button', { name })).toBeDisabled()
    }
    expect(within(sensors).getByText('FREE')).toBeInTheDocument()
  })

  it('shows the plan without a stepper, priced per month', async () => {
    const { panel } = await setup()
    const plan = group(panel, 'Plan')
    expect(within(plan).queryByRole('button')).not.toBeInTheDocument()
    expect(within(plan).getByText('$9.99/mo')).toBeInTheDocument()
    expect(within(plan).getByText('Unlimited')).toBeInTheDocument()
  })

  it('limits the plan to one', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: /^choose your plan/i }))
    expect(within(card('Cam Unlimited')).getByRole('button', { name: /increase/i })).toBeDisabled()
  })

  it('confirms checkout with a placeholder message', async () => {
    const { user, panel } = await setup()
    await user.click(within(panel).getByRole('button', { name: 'Checkout' }))
    expect(within(panel).getByText(/checkout isn’t part of this prototype/i)).toBeInTheDocument()
  })
})
