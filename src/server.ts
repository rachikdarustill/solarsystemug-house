import { register } from './routes.js'
import { prismaTransaction } from './store.js'
import { PrismaClient } from '@prisma/client'
import { createApp } from './app.js'

const db = new PrismaClient()
const app = createApp(() => db.item.count())
register(
  app,
  prismaTransaction(db),
  process.env.APP_ORIGIN ?? 'http://127.0.0.1:3000',
)
app.addHook('onClose', async () => db.$disconnect())
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => void app.close())
}
console.log(
  await app.listen({ host: process.env.HOST ?? '127.0.0.1', port: 3000 }),
)
