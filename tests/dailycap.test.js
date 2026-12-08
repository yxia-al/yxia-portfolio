// Offline checks for the daily cap (src/lib/dailycap.js).
// They use a FAKE Redis (a plain Map), so nothing real is touched and no AI request is used.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { DAILY_CAP, dailyKey, reserveAiCall } from '../src/lib/dailycap.js'

// a fake Redis with only what the cap needs: incr and expire
function fakeRedis({ broken = false } = {}) {
  const store = new Map()
  const expires = []
  return {
    store,
    expires,
    incr: async (key) => {
      if (broken) throw new Error('Redis is down')
      const next = (store.get(key) ?? 0) + 1
      store.set(key, next)
      return next
    },
    expire: async (key, seconds) => {
      expires.push({ key, seconds })
    },
  }
}

// silences console.error for tests that cause an error on purpose
async function quietly(run) {
  const original = console.error
  console.error = () => {}
  try {
    return await run()
  } finally {
    console.error = original
  }
}

test('the cap leaves some of the 50 free requests unused', () => {
  assert.ok(DAILY_CAP <= 45)
  assert.ok(DAILY_CAP >= 30)
})

test('the counter is named after the UTC date', () => {
  assert.equal(dailyKey(new Date('2026-12-08T10:00:00Z')), 'portfolio:ai-calls:2026-12-08')
})

test('a new day starts at 00:00 UTC, which is 8:00 AM in the Philippines', () => {
  const lastMinute = dailyKey(new Date('2026-12-08T23:59:59Z')) // 7:59 AM on the 9th in the Philippines
  const firstMinute = dailyKey(new Date('2026-12-09T00:00:00Z')) // 8:00 AM on the 9th
  assert.notEqual(lastMinute, firstMinute)
  assert.equal(lastMinute, 'portfolio:ai-calls:2026-12-08')
  assert.equal(firstMinute, 'portfolio:ai-calls:2026-12-09')
})

test('calls are allowed up to the cap, and the next one is refused', async () => {
  const redis = fakeRedis()
  for (let i = 1; i <= 3; i++) {
    assert.deepEqual(await reserveAiCall(redis, { cap: 3 }), { allowed: true }, `call ${i}`)
  }
  assert.deepEqual(await reserveAiCall(redis, { cap: 3 }), { allowed: false, reason: 'cap' })
  assert.deepEqual(await reserveAiCall(redis, { cap: 3 }), { allowed: false, reason: 'cap' })
})

test('the default cap is DAILY_CAP', async () => {
  const redis = fakeRedis()
  redis.store.set(dailyKey(), DAILY_CAP - 1)
  assert.deepEqual(await reserveAiCall(redis), { allowed: true }) // the last allowed call
  assert.deepEqual(await reserveAiCall(redis), { allowed: false, reason: 'cap' })
})

test('the next day has a fresh counter', async () => {
  const redis = fakeRedis()
  const monday = new Date('2026-12-07T12:00:00Z')
  const tuesday = new Date('2026-12-08T12:00:00Z')
  await reserveAiCall(redis, { cap: 1, now: monday })
  assert.equal((await reserveAiCall(redis, { cap: 1, now: monday })).allowed, false)
  assert.equal((await reserveAiCall(redis, { cap: 1, now: tuesday })).allowed, true)
})

test('only the first call of the day sets the timer, for two days', async () => {
  const redis = fakeRedis()
  await reserveAiCall(redis, { cap: 5 })
  await reserveAiCall(redis, { cap: 5 })
  await reserveAiCall(redis, { cap: 5 })
  assert.equal(redis.expires.length, 1)
  assert.equal(redis.expires[0].seconds, 172800)
})

test('without Redis the cap is skipped (local use)', async () => {
  assert.deepEqual(await reserveAiCall(null), { allowed: true })
})

test('if Redis fails, the AI call is refused (fail closed)', async () => {
  await quietly(async () => {
    assert.deepEqual(await reserveAiCall(fakeRedis({ broken: true })), { allowed: false, reason: 'redis-error' })
  })
})
