import type { PrismaClient } from '@prisma/client'
import items from './catalog.json' with { type: 'json' }

export const catalog = items.map((item, index) => ({
  ...item,
  position: index + 1,
  sku: item.sku || null,
  barcode: item.barcode || null,
  photo: item.photo || null,
  min: BigInt(item.min)
}))

export async function initialize(db: PrismaClient) {
  if (catalog.length !== 119 || new Set(catalog.map(i => i.id)).size !== 119) {
    throw new Error('Проверьте состав исходного каталога')
  }
  return db.$transaction(async tx => {
    // Повторный запуск не должен изменять рабочий склад.
    if (await tx.admin.count() || await tx.item.count() ||
        await tx.team.count() || await tx.operation.count()) {
      return false
    }
    await tx.item.createMany({ data: catalog })
    await tx.admin.create({ data: { id: 1, login: 'admin' } })
    return true
  }, { isolationLevel: 'Serializable' })
}
