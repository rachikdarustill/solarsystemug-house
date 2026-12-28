import { readFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { read, write, type Transaction } from './store.js'
import { revision, type Command } from './domain.js'
import { verify } from './auth.js'
import { xlsx } from './xlsx.js'

export function register(
  app: FastifyInstance,
  transaction: Transaction,
  origin: string,
) {
  const secure = origin.startsWith('https://')
  if (!secure && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin))
    throw Error('Проверьте APP_ORIGIN')
  const cookieName = secure ? '__Host-house' : 'house'
  const sessions = new Map<string, number>()
  const attempts: number[] = []
  const lifetime = 8 * 3600
  const cookie = (id: string) =>
    cookieName +
    '=' +
    id +
    '; HttpOnly; Path=/; SameSite=Strict; Max-Age=' +
    (id ? lifetime : 0) +
    (secure ? '; Secure' : '')
  function sessionId(header?: string) {
    return (
      header
        ?.split(/;\s*/)
        .find((c) => c.startsWith(cookieName + '='))
        ?.slice(cookieName.length + 1) ?? ''
    )
  }
  const active = (id: string) => (sessions.get(id) ?? 0) > Date.now()
  app.addHook('onRequest', async (req, reply) => {
    reply
      .header('Cache-Control', 'no-store')
      .header('X-Content-Type-Options', 'nosniff')
      .header(
        'Content-Security-Policy',
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
      )
    const path = req.routeOptions.url
    if (!path?.startsWith('/api/')) return
    if (
      req.method === 'POST' &&
      (req.headers.origin !== origin || req.headers['x-house'] !== '1')
    )
      return reply.code(403).send({ message: 'Источник запроса отклонён' })
    if (path === '/api/login' || path === '/api/session') return
    const id = sessionId(req.headers.cookie)
    if (!active(id))
      return reply.code(401).send({ message: 'Войдите в систему' })
    if (path === '/api/logout' && req.method === 'POST') sessions.delete(id)
  })
  app.get('/api/session', async (req) => ({
    authenticated: active(sessionId(req.headers.cookie)),
  }))
  for (const file of [
    'index.html',
    'app.js',
    'styles.css',
    'logo.png',
    'mark.png',
    'ledger.js',
  ]) {
    const data = readFileSync(new URL('../web/' + file, import.meta.url))
    const mime = file.endsWith('.png')
      ? 'image/png'
      : file.endsWith('.css')
        ? 'text/css'
        : file.endsWith('.js')
          ? 'text/javascript'
          : 'text/html'
    app.get(file === 'index.html' ? '/' : '/' + file, async (_, reply) =>
      reply.type(mime).send(data),
    )
  }
  app.post<{ Body: { login: string; password: string } }>(
    '/api/login',
    { bodyLimit: 2048 },
    async (req, reply) => {
      const now = Date.now()
      while (attempts.length && attempts[0] < now - 60000) attempts.shift()
      if (attempts.length >= 8)
        return reply.code(429).send({ message: 'Повторите вход через минуту' })
      attempts.push(now)
      const { login, password } = req.body ?? {}
      const hash = await transaction(
        async (q) =>
          (
            await q(
              'SELECT "passwordHash" FROM "Admin" WHERE id=1 AND login=$1',
              typeof login === 'string' ? login : '',
            )
          )[0]?.passwordHash,
      )
      if (
        typeof password !== 'string' ||
        typeof hash !== 'string' ||
        !(await verify(password, hash))
      )
        return reply.code(401).send({ message: 'Неверный логин или пароль' })
      for (const [key, expiry] of sessions)
        if (expiry <= now) sessions.delete(key)
      const id = randomBytes(32).toString('hex')
      sessions.set(id, now + lifetime * 1000)
      return reply.header('Set-Cookie', cookie(id)).send({ ok: true })
    },
  )
  app.post('/api/logout', async (_, reply) =>
    reply.header('Set-Cookie', cookie('')).send({ ok: true }),
  )
  app.get('/api/state', async () => {
    const state = await transaction(read)
    return { state, revision: revision(state) }
  })
  app.get('/api/report', async (_, reply) =>
    reply
      .type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      .header('Content-Disposition', 'attachment; filename="house.xlsx"')
      .send(xlsx(await transaction(read))),
  )
  app.post<{ Body: Command }>(
    '/api/command',
    { bodyLimit: 64000000 },
    async (req, reply) => {
      try {
        const state = await transaction((q) => write(q, req.body))
        return { state, revision: revision(state) }
      } catch (e) {
        const err = e as Error & { statusCode?: number }
        if (err.statusCode === 409 || err.statusCode === 400)
          return reply.code(err.statusCode).send({ message: err.message })
        return reply
          .code(500)
          .send({
            message:
              'Не удалось провести изменение. Проверьте данные и обновите журнал.',
          })
      }
    },
  )
  app.setErrorHandler((err, _, reply) => {
    const status = (err as { statusCode?: number }).statusCode ?? 500
    reply
      .code(status)
      .send({
        message:
          status >= 500 ? 'Сервис временно недоступен' : 'Запрос отклонён',
      })
  })
}
