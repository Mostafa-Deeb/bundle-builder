import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from './test/renderApp'

const panel = () => screen.getByRole('complementary', { name: 'Your security system' })
const card = (title: string) => screen.getByRole('article', { name: title })
const saveLink = () => within(panel()).getByRole('button', { name: 'Save my system for later' })

describe('Save my system for later', () => {
  afterEach(() => vi.restoreAllMocks())

  it('restores the saved system after a reload', async () => {
    const user = userEvent.setup()
    const first = await renderApp()

    // Configure: add a doorbell, switch Cam v4 to Black and add one.
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Duo Cam Doorbell' }))
    await user.click(within(card('Wyze Cam v4')).getByRole('button', { name: 'Black' }))
    await user.click(within(card('Wyze Cam v4')).getByRole('button', { name: /increase/i }))
    await user.click(saveLink())
    expect(within(panel()).getByText(/saved! your system will be here/i)).toBeInTheDocument()

    // Leave and come back.
    first.unmount()
    await renderApp()

    expect(within(panel()).getByText('Welcome back! We restored your saved system.')).toBeInTheDocument()
    expect(within(card('Wyze Duo Cam Doorbell')).getByRole('status')).toHaveTextContent('1')
    expect(within(card('Wyze Cam v4')).getByRole('button', { name: 'Black' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(card('Wyze Cam v4')).getByRole('status')).toHaveTextContent('1')
    expect(within(panel()).getByText('Wyze Cam v4 (White)')).toBeInTheDocument()
    expect(within(panel()).getByText('Wyze Cam v4 (Black)')).toBeInTheDocument()
    expect(within(panel()).getByText('$307.83')).toBeInTheDocument()
  })

  it('does not keep changes that were never saved', async () => {
    const user = userEvent.setup()
    const first = await renderApp()
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Duo Cam Doorbell' }))
    first.unmount()

    await renderApp()
    expect(within(card('Wyze Duo Cam Doorbell')).getByRole('status')).toHaveTextContent('0')
    expect(within(panel()).getByText('$209.87')).toBeInTheDocument()
    expect(within(panel()).queryByText(/welcome back/i)).not.toBeInTheDocument()
  })

  it('hides the confirmation once the system changes again', async () => {
    const user = userEvent.setup()
    await renderApp()
    await user.click(saveLink())
    expect(within(panel()).getByText(/saved!/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Duo Cam Doorbell' }))
    expect(within(panel()).queryByText(/saved!/i)).not.toBeInTheDocument()
  })

  it('says so when the browser blocks storage', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError')
    })
    const user = userEvent.setup()
    await renderApp()
    await user.click(saveLink())
    expect(within(panel()).getByText(/couldn’t save your system/i)).toBeInTheDocument()
  })
})
