import catalog from '../../src/data/catalog.json'

/** GET /api/catalog: the product catalog the app renders from (bonus backend). */
export default async (request: Request): Promise<Response> => {
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET' } })
  }
  return Response.json(catalog, {
    headers: { 'Cache-Control': 'public, max-age=300' },
  })
}

export const config = { path: '/api/catalog' }
