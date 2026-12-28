import Fastify from 'fastify'

export function createApp(checkDatabase: () => Promise<unknown>) {
  const app = Fastify()
  app.get('/health/live', async () => ({ status: 'ok' }))
  app.get('/health/ready', async (_, reply) => {
    try {
      await checkDatabase()
      return { status: 'ok' }
    } catch {
      return reply.code(503).send({ status: 'unavailable' })
    }
  })
  return app
}
