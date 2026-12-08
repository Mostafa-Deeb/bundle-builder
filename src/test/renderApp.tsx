import { render, screen } from '@testing-library/react'
import App from '../App'

/** Renders the app and waits until the catalog has loaded and the review panel is on screen. */
export async function renderApp() {
  const result = render(<App />)
  await screen.findByRole('complementary', { name: 'Your security system' })
  return result
}
