import { type Middleware } from '../router.ts'
import { RouteError } from '../utils/route-error.ts'

export const rateLimit = (time: number, max: number): Middleware => {
  const requests = new Map<string, any>()

  // salvo apenas em memoria do Node, precisamos limpar de x em x tempo para não ter vazamento de memória, 
  // pois pode estourar a memoria do Node

  const THIRTY_MINUTES = 30 * 60 * 1000
  setInterval(() => {
    // requests.clear() 
    const now = Date.now()
    for (const [key, item] of requests) {
      if (now >= item.reset) requests.delete(key)
    }
  }, THIRTY_MINUTES).unref() // Caso o Server parou de funcionar, não deixe o node rodando só para manter esse setInterval vivo

  return (req, res) => {
    const now = Date.now()
    const key = req.ip
    let request = requests.get(key)

    if (request === undefined) {
      request = {
        hits: 0,
        reset: now + time
      }
      requests.set(key, request)
    }

    request.hits += 1
    const sLeft = Math.ceil((request.reset - now) / 1000)
    const rLeft = Math.max(0, max - request.hits)
    const sTime = Math.ceil(time / 1000)
    res.setHeader('RateLimit', `'default';r=${rLeft};t=${sLeft}`)
    res.setHeader('RateLimit-Policy', `"default";q=${max};w=${sTime}`)

    if (request.hits > max) {
      res.setHeader('Retry-After', `${sLeft}`)
      throw new RouteError(429, 'Rate-Limit')
    }

    console.log(requests)

  }
}