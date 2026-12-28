import type { PrismaClient } from '@prisma/client'
import {
  L,
  apply,
  revision,
  invalid,
  type Command,
  type State,
} from './domain.js'

export type Row = Record<string, unknown>
export type Query = (sql: string, ...args: string[]) => Promise<Row[]>
export type Transaction = <T>(fn: (q: Query) => Promise<T>) => Promise<T>
export const prismaTransaction =
  (db: PrismaClient): Transaction =>
  (fn) =>
    db.$transaction(
      (tx) => fn((sql, ...args) => tx.$queryRawUnsafe<Row[]>(sql, ...args)),
      { timeout: 30000 },
    )
// SQL is constant. The only input parameter is a bound JSON document.
const readSQL = `SELECT jsonb_build_object(
 'version',1,'catalogVersion','supplier-2026-12',
 'items',coalesce((select jsonb_agg((to_jsonb(i)-'position') || jsonb_build_object(
 'sku',coalesce(sku,''),'barcode',coalesce(barcode,''),'photo',coalesce(photo,'')) order by position) from "Item" i),'[]'),
 'teams',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'contact',coalesce(contact,'')) order by id) from "Team"),'[]'),
 'projects',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'address',coalesce(address,''),'closed',closed,'team',"teamId") order by id) from "Project"),'[]'),
 'ops',coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',o.id,'type',o.type,'project',coalesce("projectId",''),
 'date',to_char(o.date at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),'note',note,'reversalOf',"reversalOf",
 'lines',(select jsonb_agg(jsonb_build_object('item',"itemId",'q',q,'serials',serials) order by position)
 from "Line" where "operationId"=o.id))) order by sequence) from "Operation" o),'[]')
 ) as state`
export async function read(q: Query) {
  const state = (await q(readSQL))[0].state as State
  // APK compares reversal lines as JSON strings. jsonb reorders object keys.
  for (const op of state.ops)
    op.lines = op.lines.map(({ item, q, serials }) => ({ item, q, serials }))
  return state
}
const inserts = {
  items: `INSERT INTO "Item" (id,position,name,category,brand,model,sku,barcode,unit,min,serial,photo)
 SELECT v->>'id',n,v->>'name',v->>'category',coalesce(v->>'brand',''),coalesce(v->>'model',''),
 nullif(v->>'sku',''),nullif(v->>'barcode',''),v->>'unit',(v->>'min')::bigint,(v->>'serial')::boolean,nullif(v->>'photo','')
 FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS a(v,n)
 ON CONFLICT(id) DO UPDATE SET name=excluded.name,category=excluded.category,brand=excluded.brand,model=excluded.model,
 sku=excluded.sku,barcode=excluded.barcode,unit=excluded.unit,min=excluded.min,serial=excluded.serial,photo=excluded.photo`,
  teams: `INSERT INTO "Team" (id,name,contact)
 SELECT v->>'id',v->>'name',v->>'contact' FROM jsonb_array_elements($1::jsonb) v
 ON CONFLICT(id) DO UPDATE SET name=excluded.name, contact=excluded.contact`,
  projects: `INSERT INTO "Project" (id,name,address,"teamId",closed)
 SELECT v->>'id',v->>'name',v->>'address',v->>'team',(v->>'closed')::boolean FROM jsonb_array_elements($1::jsonb) v
 ON CONFLICT(id) DO UPDATE SET name=excluded.name,address=excluded.address,"teamId"=excluded."teamId",closed=excluded.closed`,
  ops: `INSERT INTO "Operation" (id,type,date,"projectId","authorId",note,"reversalOf")
 SELECT v->>'id',(v->>'type')::"Movement",(v->>'date')::timestamptz,nullif(v->>'project',''),1,coalesce(v->>'note',''),v->>'reversalOf'
 FROM jsonb_array_elements($1::jsonb) WITH ORDINALITY AS a(v,n) ORDER BY n`,
  lines: `INSERT INTO "Line" ("operationId",position,"itemId",q,serials)
 SELECT op->>'id',n,v->>'item',(v->>'q')::bigint,ARRAY(select jsonb_array_elements_text(v->'serials'))
 FROM jsonb_array_elements($1::jsonb) op CROSS JOIN LATERAL jsonb_array_elements(op->'lines') WITH ORDINALITY AS a(v,n)`,
}
export async function write(q: Query, command: Command) {
  await q('SELECT id FROM "Admin" WHERE id=1 FOR UPDATE')
  const current = await read(q)
  const next = apply(current, command)
  const restore = command.kind === 'restore'
  if (restore) {
    // Restore is explicit and atomic. Never touch Admin or credentials.
    for (const table of ['Line', 'Operation', 'Project', 'Team', 'Item'])
      await q('DELETE FROM "' + table + '"')
  }
  for (const kind of ['items', 'teams', 'projects'] as const) {
    if (restore || command.kind === kind)
      await q(inserts[kind], JSON.stringify(next[kind]))
  }
  if (restore || command.kind === 'ops') {
    const ops = JSON.stringify(restore ? next.ops : next.ops.slice(-1))
    await q(inserts.ops, ops)
    await q(inserts.lines, ops)
  }
  const saved = await read(q)
  L.replay(saved)
  if (
    !restore &&
    revision(saved) === revision(current) &&
    command.kind === 'ops'
  )
    invalid('Операция не сохранена')
  return saved
}
