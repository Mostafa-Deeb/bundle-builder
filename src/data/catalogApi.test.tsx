import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import handler, { config } from '../../netlify/functions/catalog.mts'
import { catalog } from './catalog'
import { CATALOG_URL, fetchCatalog, isCatalog } from './catalogApi'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

describe('fetchCatalog', () => {
  it('loads the catalog from the API', async () => {
    await expect(fetchCatalog()).resolves.toEqual(catalog)
    expect(fetch).toHaveBeenCalledWith(CATALOG_URL, expect.anything())
  })

  it('rejects a failed response', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(json({ error: 'nope' }, 500))
    await expect(fetchCatalog()).rejects.toThrow('500')
  })

  it('rejects data with the wrong shape', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(json({ products: 'not a list' }))
    await expect(fetchCatalog()).rejects.toThrow('unexpected shape')
  })

  it('recognises a valid catalog', () => {
    expect(isCatalog(catalog)).toBe(true)
    expect(isCatalog(null)).toBe(false)
    expect(isCatalog({ ...catalog, steps: [] })).toBe(false)
  })
})

describe('App while loading the catalog', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows a loading message, then the builder', async () => {
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading your security system')
    expect(await screen.findByRole('complementary', { name: 'Your security system' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(5)
  })

  it('shows an error with a working retry when the API fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t load the products')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('complementary', { name: 'Your security system' })).toBeInTheDocument()
  })
})

describe('Netlify Function GET /api/catalog', () => {
  it('serves catalog.json as JSON at /api/catalog', async () => {
    expect(config.path).toBe('/api/catalog')
    const response = await handler(new Request('https://example.com/api/catalog'))
    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toContain('application/json')
    expect(await response.json()).toEqual(catalog)
  })

  it('only allows GET', async () => {
    const response = await handler(new Request('https://example.com/api/catalog', { method: 'POST' }))
    expect(response.status).toBe(405)
  })
})
