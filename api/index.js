import { createApp } from '../server/app.js'

export const config = {
  api: {
    bodyParser: false,
  },
}

const { app } = createApp({ trustProxy: true })

/**
 * Restores the original `/api/...` pathname when Vercel routes through `/api/index.js?__path=...`.
 */
export function normalizeVercelApiUrl(rawUrl) {
  const parsed = new URL(rawUrl || '/api', 'http://localhost')
  if (parsed.searchParams.has('__path')) {
    const subPath = parsed.searchParams.get('__path') || ''
    parsed.searchParams.delete('__path')
    const queryString = parsed.searchParams.toString()
    const targetPath =
      parsed.pathname === '/api/index.js' || parsed.pathname === '/api'
        ? `/api/${subPath.replace(/^\/+/, '')}`
        : parsed.pathname
    return `${targetPath}${queryString ? `?${queryString}` : ''}`
  }
  return `${parsed.pathname}${parsed.search}`
}

export default function handler(req, res) {
  req.url = normalizeVercelApiUrl(req.url)
  return app(req, res)
}
