import { PrismaClient } from '@prisma/client'
import { encode } from './auth.js'
const db = new PrismaClient()
try {
  if (process.stdin.isTTY)
    throw Error(
      'Передайте новый пароль через стандартный ввод без вывода на экран',
    )
  let input = ''
  for await (const part of process.stdin) input += part
  const passwordHash = await encode(input.replace(/\r?\n$/, ''))
  const result = await db.admin.updateMany({
    where: { id: 1, passwordHash: null },
    data: { passwordHash },
  })
  if (!result.count)
    throw Error('Администратор отсутствует или уже активирован')
  console.log('Администратор активирован')
} finally {
  await db.$disconnect()
}
