import { readFile } from 'node:fs/promises'
import { AuthApi } from './api/auth/index.ts'
import { LmsApi } from './api/lms/index.ts'
import { Core } from './core/core.ts'
import { RouteError } from './core/utils/route-error.ts'
import { sha256 } from './api/auth/utils.ts'
import { rateLimit } from './core/middleware/rate-limit.ts'
import { logger } from './core/middleware/logger.ts'

const core = new Core()

core.router.use([logger, rateLimit(10_000, 100)])
new AuthApi(core).init()
new LmsApi(core).init()

core.router.get('/', async (req, res) => {
  const index = await readFile('./front/index.html', 'utf-8')
  res.status(200).end(index)
})

core.router.get('/segura', async (req, res) => {
  const sid = req.cookies['__Secure-sid']
  if (!sid) {
    throw new RouteError(401, 'não autenticado')
  }
  const sid_hash = sha256(sid)
  const session = core.db
    .query('SELECT "user_id" FROM "sessions" WHERE "sid_hash" = ?')
    .get(sid_hash)

  if (!session) {
    throw new RouteError(404, 'usuário não encontrado')
  }
  res.status(200).json(session)
})


core.router.get('/limite', async (req, res) => {
  res.status(200).json('acessou')
}, [rateLimit(3000, 5)])
core.init()
