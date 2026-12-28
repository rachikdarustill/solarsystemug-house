import { PrismaClient } from '@prisma/client'
import { initialize } from './bootstrap.js'

const db = new PrismaClient()
try {
  console.log(await initialize(db)
    ? 'Созданы 119 позиций и администратор без доступа до активации'
    : 'База уже содержит данные. Инициализация пропущена')
} finally {
  await db.$disconnect()
}
