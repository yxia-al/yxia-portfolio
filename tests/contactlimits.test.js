// Offline checks for the contact form limits (src/lib/contactlimits.js).
// They use a FAKE Redis and FAKE counters, so nothing real is touched.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CONTACT_LIMITS,
  createContactLimiters,
  checkContactLimits,
  contactLimitMessage,
  emailKey,
  reserveEmail,
} from '../src/lib/contactlimits.js'

function fakeRedis({ broken = false } = {}) {
  const store = new Map()
  return {
    store,
    incr: async (key) => {
      if (broken) throw new Error('Redis is down')
      const next = (store.get(key) ?? 0) + 1
      store.set(key, next)
      return next
    },
    expire: async () => {},
  }
}

function fakeLimiter(success, secondsFromNow = 30) {
  return { limit: async () => ({ success, reset: Date.now() + secondsFromNow * 1000 }) }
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

test('the contact limits are small, and the site cap is under the Resend limit of 100 per day', () => {
  assert.ok(CONTACT_LIMITS.perHour <= 5)
  assert.ok(CONTACT_LIMITS.perDay <= 10)
  assert.ok(CONTACT_LIMITS.dailyCap < 100)
})

test('createContactLimiters returns null without Redis, and two limiters with it', () => {
  assert.equal(createContactLimiters(null), null)
  const limiters = createContactLimiters({})
  assert.equal(typeof limiters.hour.limit, 'function')
  assert.equal(typeof limiters.day.limit, 'function')
})

test('nothing is checked when there are no limiters (local use)', async () => {
  assert.deepEqual(await checkContactLimits(null, '1.2.3.4'), { allowed: true })
})

test('a visitor under both limits is allowed', async () => {
  const limiters = { hour: fakeLimiter(true), day: fakeLimiter(true) }
  assert.deepEqual(await checkContactLimits(limiters, '1.2.3.4'), { allowed: true })
})

test('the hour limit blocks, with the seconds to wait', async () => {
  const limiters = { hour: fakeLimiter(false, 600), day: fakeLimiter(true) }
  const result = await checkContactLimits(limiters, '1.2.3.4')
  assert.equal(result.allowed, false)
  assert.equal(result.reason, 'hour')
  assert.ok(result.retryAfterSeconds >= 599 && result.retryAfterSeconds <= 600)
})

test('the day limit blocks', async () => {
  const limiters = { hour: fakeLimiter(true), day: fakeLimiter(false, 3600) }
  const result = await checkContactLimits(limiters, '1.2.3.4')
  assert.equal(result.allowed, false)
  assert.equal(result.reason, 'day')
})

test('if Redis fails, the visitor is NOT allowed (fail closed)', async () => {
  const broken = { limit: async () => { throw new Error('Redis is down') } }
  const result = await quietly(() => checkContactLimits({ hour: broken, day: broken }, '1.2.3.4'))
  assert.equal(result.allowed, false)
  assert.equal(result.reason, 'redis-error')
})

test('the messages are friendly and differ for hour and day', () => {
  const hour = contactLimitMessage({ reason: 'hour' })
  const day = contactLimitMessage({ reason: 'day' })
  assert.match(hour, /^You have sent several messages/)
  assert.match(day, /tomorrow/)
  assert.notEqual(hour, day)
})

test('the site counter is named after the UTC date and differs from the chatbot counter', () => {
  assert.equal(emailKey(new Date('2026-12-10T10:00:00Z')), 'portfolio:emails:2026-12-10')
  assert.doesNotMatch(emailKey(), /ai-calls/)
})

test('emails are allowed up to the cap, and the next one is refused', async () => {
  const redis = fakeRedis()
  for (let i = 1; i <= 3; i++) {
    assert.deepEqual(await reserveEmail(redis, { cap: 3 }), { allowed: true }, `email ${i}`)
  }
  assert.deepEqual(await reserveEmail(redis, { cap: 3 }), { allowed: false, reason: 'cap' })
})

test('the default cap is the one in CONTACT_LIMITS', async () => {
  const redis = fakeRedis()
  redis.store.set(emailKey(), CONTACT_LIMITS.dailyCap - 1)
  assert.deepEqual(await reserveEmail(redis), { allowed: true })
  assert.deepEqual(await reserveEmail(redis), { allowed: false, reason: 'cap' })
})

test('the next day has a fresh counter', async () => {
  const redis = fakeRedis()
  const today = new Date('2026-12-10T12:00:00Z')
  const tomorrow = new Date('2026-12-11T12:00:00Z')
  await reserveEmail(redis, { cap: 1, now: today })
  assert.equal((await reserveEmail(redis, { cap: 1, now: today })).allowed, false)
  assert.equal((await reserveEmail(redis, { cap: 1, now: tomorrow })).allowed, true)
})

test('no Redis (local use): the cap is skipped', async () => {
  assert.deepEqual(await reserveEmail(null), { allowed: true })
})

test('if Redis fails, no email is allowed (fail closed)', async () => {
  const result = await quietly(() => reserveEmail(fakeRedis({ broken: true })))
  assert.deepEqual(result, { allowed: false, reason: 'redis-error' })
})
