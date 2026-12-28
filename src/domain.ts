import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { catalog } from './bootstrap.js'
import type { Movement } from '@prisma/client'

export type Item = Omit<
  (typeof catalog)[number],
  'position' | 'min' | 'sku' | 'barcode' | 'photo'
> & { min: number; sku: string; barcode: string; photo: string }
export type Team = { id: string; name: string; contact: string }
export type Project = {
  id: string
  name: string
  address: string
  team: string
  closed: boolean
}
export type Op = {
  id: string
  type: Movement
  date: string
  note: string
  project: string
  reversalOf?: string
  lines: { item: string; q: number; serials: string[] }[]
}
export type State = {
  version: 1
  items: Item[]
  teams: Team[]
  projects: Project[]
  ops: Op[]
  catalogVersion: string
}
export type Command = {
  kind: 'items' | 'teams' | 'projects' | 'ops' | 'restore'
  value: unknown
  revision: string
}
export const L: {
  replay(s: State): unknown
  saveItem(s: State, v: Item): State
  saveTeam(s: State, v: Team): State
  saveProject(s: State, v: Project): State
  addOperation(s: State, v: Op): State
  sheets(s: State): { name: string; rows: (number | string)[][] }[]
  mergeCatalog(s: State, items: Item[], version: string): State
} = createRequire(import.meta.url)('../web/ledger.js')
export const revision = (s: State) =>
  createHash('sha256').update(JSON.stringify(s)).digest('hex')
export function invalid(message: string, statusCode = 400): never {
  throw Object.assign(new Error(message), { statusCode })
}
export function apply(s: State, c: Command): State {
  if (!c || c.revision !== revision(s))
    invalid('Данные изменились. Обновите страницу и проверьте журнал.', 409)
  try {
    const v = c.value
    if (!v || typeof v !== 'object' || Array.isArray(v)) invalid('Нет данных')
    let next: State
    switch (c.kind) {
      case 'items':
        next = L.saveItem(s, v as Item)
        break
      case 'teams':
        next = L.saveTeam(s, v as Team)
        break
      case 'projects':
        next = L.saveProject(s, v as Project)
        break
      case 'ops':
        next = L.addOperation(s, v as Op)
        break
      case 'restore': {
        const backup = v as State
        L.replay(backup)
        const original: Item[] = createRequire(import.meta.url)(
          '../web/catalog.js',
        )
        next = L.mergeCatalog(
          { ...backup, catalogVersion: '' },
          original,
          'supplier-2026-12',
        )
        break
      }
      default:
        invalid('Неизвестная команда')
    }
    if (JSON.stringify(next).length > 48000000) invalid('Слишком большая база')
    return next
  } catch (e) {
    invalid(
      e instanceof Error && !(e instanceof TypeError)
        ? e.message
        : 'Неверные данные',
    )
  }
}
