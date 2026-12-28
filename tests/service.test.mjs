import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { citext } from '@electric-sql/pglite/contrib/citext'
import { unzipSync, strFromU8 } from 'fflate'
import { createApp } from '../dist/app.js'
import { register } from '../dist/routes.js'
import { encode } from '../dist/auth.js'
import { L } from '../dist/domain.js'
import items from '../reference/catalog.js'

test('Склад через Fastify и PostgreSQL в памяти', async (t) => {
  const db = new PGlite({ extensions: { citext } })
  t.after(() => db.close())
  await db.exec(
    readFileSync('prisma/migrations/0001_house/migration.sql', 'utf8'),
  )
  const password = randomUUID()
  await db.query('INSERT INTO "Admin" VALUES (1,$1,$2)', [
    'admin',
    await encode(password),
  ])
  const app = createApp(() => db.query('select 1'))
  const origin = 'https://house.test'
  register(
    app,
    (fn) =>
      db.transaction((tx) =>
        fn(async (sql, ...args) => (await tx.query(sql, args)).rows),
      ),
    origin,
  )
  t.after(() => app.close())
  const headers = { origin, 'x-house': '1' }
  const post = (path, payload) =>
    app.inject({ method: 'POST', url: '/api/' + path, headers, payload })
  const get = (path) => app.inject({ url: '/api/' + path, headers })
  assert.equal((await app.inject('/')).statusCode, 200)
  assert.deepEqual((await get('session')).json(), { authenticated: false })
  assert.equal((await get('state')).statusCode, 401)
  assert.equal(
    (await post('login', { login: 'admin', password: 'incorrect' })).statusCode,
    401,
  )
  const login = await post('login', { login: 'admin', password })
  assert.equal(login.statusCode, 200)
  headers.cookie = login.headers['set-cookie'].split(';')[0]
  assert.match(login.headers['set-cookie'], /Secure/)
  assert.deepEqual((await get('session')).json(), { authenticated: true })
  let data = (await get('state')).json()
  const send = async (kind, value, status = 200, revision = data.revision) => {
    const result = await post('command', { kind, value, revision })
    assert.equal(result.statusCode, status, result.body.slice(0, 160))
    if (status === 200) data = result.json()
  }
  await send('restore', { version: 1, items, teams: [], projects: [], ops: [] })
  assert.deepEqual(data.state.items, items)
  const item = items[0].id
  const old = data.revision
  await send('items', { ...items[0], name: 'Новая панель' })
  await send('teams', { id: 't', name: 'Юг' }, 409, old)
  await send('teams', { id: 't', name: 'Юг' })
  const project = { id: 'p', name: 'Дом', team: 't', closed: false }
  await send('projects', project)
  const move = (type, q, project = '', note = '') => ({
    type,
    project,
    note,
    lines: [{ item, q, serials: [] }],
  })
  await send('ops', move('issue', 1000, 'p'), 400)
  await send('ops', move('receipt', 3000))
  await send('ops', move('issue', 2000, 'p'))
  await send('projects', { ...project, closed: true }, 400)
  await send('ops', move('install', 1000, 'p'))
  await send('ops', move('return', 1000, 'p'))
  await send('ops', {
    type: 'reverse',
    reversalOf: data.state.ops.at(-1).id,
    note: 'Ошибка',
  })
  await send('ops', move('loss', 1000, 'p', 'Брак'))
  await send('projects', { ...project, closed: true })
  await send('ops', move('adjustin', 3000, '', 'Проверка'))
  await send('ops', move('adjustout', 1000, '', 'Проверка'))
  await send('ops', move('stockloss', 1000, '', 'Брак'))
  assert.equal(L.replay(data.state).get(item, 'stock'), 2000)
  const snapshot = data.state
  await send('restore', snapshot)
  assert.deepEqual((await get('state')).json().state, snapshot)
  const report = unzipSync((await get('report')).rawPayload)
  assert.match(strFromU8(report['xl/worksheets/sheet1.xml']), /Новая панель/)
  assert.match(strFromU8(report['xl/worksheets/sheet3.xml']), /Брак/)
  headers.origin = 'https://other.test'
  await send('teams', { id: 't', name: 'test' }, 403)
  headers.origin = origin
  await post('logout', {})
  assert.deepEqual((await get('session')).json(), { authenticated: false })
  assert.equal((await get('state')).statusCode, 401)
})
