import test from 'node:test'
import assert from 'node:assert/strict'
import L from '../reference/ledger.js'
import items from '../reference/catalog.js'
import { catalog, initialize } from '../dist/bootstrap.js'
import { createApp } from '../dist/app.js'

const base = L.mergeCatalog(L.empty(), items, 'supplier-2026-12')
const item = items[0].id
const move = (s, type, q, project = '', note = '', serials = []) =>
  L.addOperation(s, { type, project, note, lines: [{ item, q, serials }] })

test('Все карточки APK сохранены в исходном порядке, движения отсутствуют', () => {
  assert.equal(base.items.length, 119)
  assert.equal(catalog.filter(i => !i.sku).length, 32)
  assert.deepEqual(catalog.map(({position, ...i}) => ({
    ...i, sku: i.sku ?? '', barcode: i.barcode ?? '', photo: i.photo ?? '', min: Number(i.min)
  })), base.items)
  const r = L.replay(base)
  assert.equal(r.balances.size, 0)
  assert.ok(items.every(i => r.get(i.id, L.STOCK) === 0))
})

test('Первичное заполнение один раз на тестовом адаптере', async () => {
  const admins = [], rows = []
  const db = {
    $transaction: fn => fn(db),
    admin: { count: () => admins.length, create: ({data}) => admins.push(data) },
    item: { count: () => rows.length, createMany: ({data}) => rows.push(...data) },
    team: { count: () => 0 }, operation: { count: () => 0 }
  }
  assert.equal(await initialize(db), true)
  assert.equal(await initialize(db), false)
  assert.equal(rows.length, 119)
  assert.deepEqual(admins, [{id: 1, login: 'admin'}])
})

test('Точность, единицы, запрет отрицательного остатка и обязательные причины', () => {
  assert.equal(L.qty('1,025', 'м'), 1025)
  assert.throws(() => L.qty('1.0001', 'м'))
  assert.throws(() => L.qty('0.5', 'шт.'))
  assert.throws(() => move(base, 'stockloss', 1000, '', 'Брак'), /Недостаточно/)
  assert.throws(() => move(base, 'adjustin', 1000), /причину/)
})

test('Выдача, монтаж, возврат, закрытие объекта и сторно', () => {
  const p = {id:'p', name:'Объект', team:'t', closed:false}
  let s = L.saveProject(L.saveTeam(base, {id:'t',name:'Бригада'}), p)
  s = move(move(s, 'receipt', 3000), 'issue', 2000, 'p')
  assert.throws(() => L.saveProject(s, {...p,closed:true}), /Закрытый/)
  s = move(move(s, 'install', 1000, 'p'), 'return', 1000, 'p')
  assert.equal(L.replay(s).get(item, L.STOCK), 2000)
  const cancel = {type:'reverse', reversalOf:s.ops.at(-1).id, note:'Ошибка'}
  assert.throws(() => L.addOperation(L.saveProject(s, {...p,closed:true}), cancel))
  s = L.addOperation(s, cancel)
  assert.equal(L.projectTotals(s,'p')[0].pending, 1000)
  assert.throws(() => L.addOperation(s,cancel), /уже отменена/)
})

test('Серийный номер привязан к товару и месту', () => {
  const s = move(L.saveItem(base,{...items[0],serial:true}), 'receipt',1000,'','',['SN1'])
  assert.throws(() => move(s,'receipt',1000,'','',['SN1']), /зарегистрирован/)
  assert.throws(() => move(s,'stockloss',1000,'','Брак',['SN2']), /не находится/)
})

test('Fastify различает доступность процесса и базы', async t => {
  let ready = false
  const app = createApp(async () => { if (!ready) throw Error() })
  t.after(() => app.close())
  assert.equal((await app.inject('/health/live')).statusCode, 200)
  assert.equal((await app.inject('/health/ready')).statusCode, 503)
  ready = true
  assert.equal((await app.inject('/health/ready')).statusCode, 200)
  assert.equal((await app.inject('/reference/index.html')).statusCode, 404)
})
