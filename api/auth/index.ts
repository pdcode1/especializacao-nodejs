import { rateLimit } from '../../core/middleware/rate-limit.ts'
import { Api } from '../../core/utils/abstract.ts'
import { v } from '../../core/utils/validate.ts'
import { RouteError } from '../../core/utils/route-error.ts'
import { AuthQuery } from './query.ts'
import { COOKIE_SID_KEY, SessionService } from './services/index.ts'
import { authTables } from './tables.ts'

export class AuthApi extends Api {
  query = new AuthQuery(this.db)
  session = new SessionService(this.core)
  handlers = {
    postUser: (req, res) => {
      const { name, username, email, password } = {
        name: v.string(req.body.name) ?? '',
        password: v.string(req.body.password) ?? '',
        username: v.string(req.body.username) ?? '',
        email: v.email(req.body.email) ?? '',
      }
      const password_hash = password
      const writeResult = this.query.insertUser({
        name,
        username,
        email,
        role: 'user',
        password_hash,
      })
      if (writeResult.changes === 0) {
        throw new RouteError(400, 'erro ao criar usuário')
      }
      res.status(201).json({ title: 'usuário criado' })
    },
    postLogin: async (req, res) => {
      const { email, password } = req.body
      const user = this.db
        .query(
          /*sql*/ `
          SELECT "id", "password_hash"
          FROM "users" WHERE "email" = ?
        `
        )
        .get(String(email))
      if (!user || password !== user.password_hash) {
        throw new RouteError(404, 'email ou senha incorretos')
      }

      const { cookie } = await this.session.create({
        userId: Number(user.id),
        ip: req.ip,
        ua: req.headers['user-agent'] ?? '',
      })

      res.setCookie(cookie)
      res.status(200).json({ title: 'autenticado' })
    },
    getSession: (req, res) => {
      const sid = req.cookies[COOKIE_SID_KEY]
      if (!sid) {
        throw new RouteError(401, 'não autorizado')
      }

      const { valid, cookie, session } = this.session.validate(sid)
      res.setCookie(cookie)
      if (!valid || !session) {
        throw new RouteError(401, 'não autorizado')
      }

      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      res.setHeader('Cache-Control', 'private', 'no-store')
      res.setHeader('Vary', 'Cookie')

      res.status(200).json(session)
    },
  } satisfies Api['handlers']
  tables(): void {
    this.db.exec(authTables)
  }
  routes(): void {
    this.router.post('/auth/user', this.handlers.postUser, [
      rateLimit(30_000, 15)
    ])
    this.router.post('/auth/login', this.handlers.postLogin, [
      rateLimit(30_000, 15)
    ])
    this.router.post('/auth/session', this.handlers.getSession)
  }
}
