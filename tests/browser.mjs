import { chromium } from 'playwright'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import assert from 'node:assert/strict'
import { createApp } from '../dist/app.js'
import { register } from '../dist/routes.js'
import { prismaTransaction } from '../dist/store.js'
import { encode } from '../dist/auth.js'

// Only the disposable PostgreSQL service in CI.
if (
  process.env.GITHUB_ACTIONS !== 'true' ||
  process.env.DATABASE_URL !==
    'postgresql://house:ci_only@127.0.0.1:5432/house_test'
)
  throw Error('Нужна изолированная база CI')
const db = new PrismaClient()
const app = createApp(() => db.item.count())
const origin = 'http://127.0.0.1:3100'
const password = randomUUID()
let browser
try {
  assert.equal(await db.item.count(), 119)
  assert.equal(await db.admin.count(), 1)
  assert.equal(await db.operation.count(), 0)
  await db.admin.update({
    where: { id: 1 },
    data: { passwordHash: await encode(password) },
  })
  register(app, prismaTransaction(db), origin)
  await app.listen({ host: '127.0.0.1', port: 3100 })
  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const stateResponses = []
  page.on('requestfailed', (r) => {
    errors.push(r.method() + ' ' + r.url() + ' ' + r.failure()?.errorText)
  })
  page.on('response', (r) => {
    if (r.url() === origin + '/api/state') stateResponses.push(r.status())
    if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + r.url())
  })
  await page.goto(origin)
  await page.fill('#login-name', 'admin')
  await page.fill('#login-password', password)
  await page.click('#login button')
  await page.click('[data-action="movement"][data-id="receipt"]')
  await page.selectOption('#line-item-0', 'supplier-202612-001')
  await page.fill('#line-qty-0', '2')
  await page.click('button[form="dialog-form"][type="submit"]')
  await page.waitForSelector('#dialog-form', { state: 'detached' })
  await page.reload()
  await page.waitForSelector('.nav')
  assert.equal(await db.operation.count(), 1)
  assert.equal((await db.line.findFirst()).q, 2000n)
  for (const width of [1440, 820, 650, 649, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    for (const section of ['stock', 'projects', 'journal', 'more', 'home']) {
      await page.click('.nav [data-id="' + section + '"]')
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        section + ' ' + width,
      )
    }
  }
  await page.click('.nav [data-id="more"]')
  await page.click('[data-action="logout"]')
  await page.waitForSelector('#login')
  assert.deepEqual(errors, [])
  // Только после входа и при перезагрузке с действующей сессией.
  assert.deepEqual(stateResponses, [200, 200])
} finally {
  await browser?.close()
  await app.close()
  await db.$disconnect()
}
