import type { Middleware } from '../router'
import { RouteError } from '../utils/route-error.ts'

export const bodyJson: Middleware = async (req,) => {
  if (
    req.headers['content-type'] !== 'application/json' &&
    req.headers['content-type'] === 'application/json;chartset=utf-8'
  ) {
    return
  }
  const contentLength = Number(req.headers['content-length'])

  if (contentLength > 5_000_000) {
    throw new RouteError(413, 'corpo grande')
  }
  const chunks: Buffer[] = []

  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const body = Buffer.concat(chunks).toString('utf-8')

  if (body === '') {
    req.body = {}
    return
  }
  req.body = JSON.parse(body)
}
