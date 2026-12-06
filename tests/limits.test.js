// Offline checks for the rate limit helper (src/lib/limits.js).
// They use a FAKE counter, so no Redis and no AI request is needed.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  LIMITS,
  createRedis,
  createLimiters,
  getClientIp,
  checkLimits,
  limitMessage,
} from '../src/lib/limits.js'

// a fake limiter: answers success or not, like the real one
function fakeLimiter(success, secondsFromNow = 30) {
  return { limit: async () => ({ success, reset: Date.now() + secondsFromNow * 1000 }) }
}

test('the limits are small enough to protect the free requests', () => {
  assert.ok(LIMITS.perMinute <= 10)
  assert.ok(LIMITS.perDay <= 30)
})

test('createRedis returns null when the settings are missing', () => {
  assert.equal(createRedis({}), null)
  assert.equal(createRedis({ KV_REST_API_URL: 'https://example.upstash.io' }), null)
  assert.equal(createRedis({ KV_REST_API_TOKEN: 'abc' }), null)
})

test('createRedis makes a connection when both settings exist', () => {
  const redis = createRedis({ KV_REST_API_URL: 'https://example.upstash.io', KV_REST_API_TOKEN: 'abc' })
  assert.ok(redis)
})

test('createLimiters returns null without Redis, and two limiters with it', () => {
  assert.equal(createLimiters(null), null)
  const limiters = createLimiters({})
  assert.equal(typeof limiters.minute.limit, 'function')
  assert.equal(typeof limiters.day.limit, 'function')
})

test('getClientIp takes the first address of x-forwarded-for', () => {
  assert.equal(getClientIp({ headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } }), '1.2.3.4')
  assert.equal(getClientIp({ headers: { 'x-forwarded-for': ' 9.9.9.9 ' } }), '9.9.9.9')
})

test('getClientIp falls back to x-real-ip, then the socket, then "unknown"', () => {
  assert.equal(getClientIp({ headers: { 'x-real-ip': '2.2.2.2' } }), '2.2.2.2')
  assert.equal(getClientIp({ headers: {}, socket: { remoteAddress: '::1' } }), '::1')
  assert.equal(getClientIp({ headers: {} }), 'unknown')
  assert.equal(getClientIp({}), 'unknown')
})

test('checkLimits allows everything when there are no limiters (local use)', async () => {
  assert.deepEqual(await checkLimits(null, '1.2.3.4'), { allowed: true })
})

test('checkLimits allows a visitor under both limits', async () => {
  const limiters = { minute: fakeLimiter(true), day: fakeLimiter(true) }
  assert.deepEqual(await checkLimits(limiters, '1.2.3.4'), { allowed: true })
})

test('checkLimits blocks when the minute limit is used up', async () => {
  const limiters = { minute: fakeLimiter(false, 20), day: fakeLimiter(true) }
  const result = await checkLimits(limiters, '1.2.3.4')
  assert.equal(result.allowed, false)
  assert.equal(result.window, 'minute')
  assert.ok(result.retryAfterSeconds >= 19 && result.retryAfterSeconds <= 21)
})

test('checkLimits blocks when the day limit is used up', async () => {
  const limiters = { minute: fakeLimiter(true), day: fakeLimiter(false, 3600) }
  const result = await checkLimits(limiters, '1.2.3.4')
  assert.equal(result.allowed, false)
  assert.equal(result.window, 'day')
})

test('checkLimits passes the visitor address to the limiter', async () => {
  let seen = null
  const spy = { limit: async (id) => { seen = id; return { success: true, reset: 0 } } }
  await checkLimits({ minute: spy, day: spy }, '8.8.8.8')
  assert.equal(seen, '8.8.8.8')
})

test('checkLimits lets the question through when Redis fails', async () => {
  const broken = { limit: async () => { throw new Error('Redis is down') } }
  const original = console.error
  console.error = () => {} // keep the test output clean
  try {
    assert.deepEqual(await checkLimits({ minute: broken, day: broken }, '1.2.3.4'), { allowed: true })
  } finally {
    console.error = original
  }
})

test('limitMessage is friendly, plain, and never mentions the system', () => {
  const minute = limitMessage({ window: 'minute', retryAfterSeconds: 20 })
  assert.match(minute, /wait about 20 seconds/)
  assert.match(limitMessage({ window: 'minute', retryAfterSeconds: 1 }), /1 second and/)
  const day = limitMessage({ window: 'day', retryAfterSeconds: 3600 })
  assert.match(day, /Contact section/)
  for (const text of [minute, day]) {
    assert.doesNotMatch(text, /redis|upstash|ip address|429/i)
  }
})
