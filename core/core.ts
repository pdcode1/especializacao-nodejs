import { createServer, type IncomingMessage, type ServerResponse, type Server } from 'node:http'
import { Router } from './router.ts'
import { customRequest } from './http/custom-request.ts'
import { customResponse } from './http/custom-response.ts'
import { logger } from './middleware/logger.ts'
import { bodyJson } from './middleware/body-json.ts'
import { RouteError } from './utils/route-error.ts'
import { Database } from './database.ts'

export class Core {
  router: Router
  server: Server
  db: Database
  constructor() {
    this.router = new Router()
    this.router.use([logger, bodyJson])
    this.server = createServer(this.handler)
    this.db = new Database('./lms.sqlite')
  }

  handler = async (request: IncomingMessage, response: ServerResponse) => {
    try {
      const req = await customRequest(request)
      const res = customResponse(response)
      for (const middleware of this.router.middlewares) {
        await middleware(req, res)
      }

      const matched = this.router.find(req.method ?? '', req.pathname)
      if (!matched) return res.status(404).end('Rota Não encontrada')

      const { route, params } = matched
      req.params = params

      for (const middleware of route.middlewares) {
        await middleware(req, res)
      }

      await route.handler(req, res)
    } catch (error) {
      if (error instanceof RouteError) {
        response.statusCode = error.status
        console.error(`${error.status} ${error.message} | ${request.method} ${request.url}`)
        response.setHeader('content-type', 'application/problem+json')
        response.end(
          JSON.stringify({
            status: response.statusCode,
            title: error.message,
          })
        )
      } else {
        response.statusCode = 500
        response.setHeader('content-type', 'application/problem+json')
        response.end(
          JSON.stringify({
            status: response.statusCode,
            title: 'error',
          })
        )
      }
    }
  }

  init() {
    this.server.listen(3000, () => {
      console.log('Server Running on: http://localhost:3000')
    })

    this.server.on('clientError', (error, socket) => {
      console.log(error)

      socket.destroy()
    })
  }
}
