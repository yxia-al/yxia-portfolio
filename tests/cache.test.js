// Offline checks for the answer cache (src/lib/cache.js).
// They use a FAKE Redis (a plain Map), so nothing real is touched and no AI request is used.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CACHE_SECONDS,
  normalizeQuestion,
  makeVersion,
  makeCacheKey,
  getCachedAnswer,
  saveAnswer,
} from '../src/lib/cache.js'

// a fake Redis: remembers what it is given, and notes the options
function fakeRedis() {
  const store = new Map()
  const calls = []
  return {
    calls,
    get: async (key) => store.get(key) ?? null,
    set: async (key, value, options) => {
      calls.push({ key, value, options })
      store.set(key, value)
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

test('the cache keeps answers for one day', () => {
  assert.equal(CACHE_SECONDS, 86400)
})

test('different spellings of one question are normalized to the same text', () => {
  const same = normalizeQuestion('what are her skills')
  assert.equal(normalizeQuestion('What are her SKILLS?'), same)
  assert.equal(normalizeQuestion('  what   are her skills!! '), same)
  assert.equal(normalizeQuestion('What are her skills...'), same)
})

test('different questions stay different', () => {
  assert.notEqual(normalizeQuestion('What are her skills?'), normalizeQuestion('What are her awards?'))
})

test('the version changes when the knowledge or the rules change', () => {
  const a = makeVersion('knowledge A', 'rules')
  assert.equal(a, makeVersion('knowledge A', 'rules'))
  assert.notEqual(a, makeVersion('knowledge B', 'rules'))
  assert.notEqual(a, makeVersion('knowledge A', 'new rules'))
})

test('the cache key is the same for the same question and version, and different otherwise', () => {
  const key = makeCacheKey('What are her skills?', 'v1')
  assert.equal(key, makeCacheKey('  WHAT are her skills ', 'v1'))
  assert.notEqual(key, makeCacheKey('What are her awards?', 'v1'))
  assert.notEqual(key, makeCacheKey('What are her skills?', 'v2'))
  assert.match(key, /^portfolio:answer:v1:[0-9a-f]{32}$/)
})

test('getCachedAnswer returns null when there is no Redis', async () => {
  assert.equal(await getCachedAnswer(null, 'key'), null)
})

test('getCachedAnswer returns null when nothing is saved', async () => {
  assert.equal(await getCachedAnswer(fakeRedis(), 'key'), null)
})

test('an answer that was saved comes back with its sources', async () => {
  const redis = fakeRedis()
  await saveAnswer(redis, 'key', { answer: 'She uses React.', sources: ['Technical skills and tools'] })
  assert.deepEqual(await getCachedAnswer(redis, 'key'), {
    answer: 'She uses React.',
    sources: ['Technical skills and tools'],
  })
})

test('saveAnswer asks Redis to forget the answer after one day', async () => {
  const redis = fakeRedis()
  await saveAnswer(redis, 'key', { answer: 'Hi', sources: [] })
  assert.deepEqual(redis.calls[0].options, { ex: 86400 })
})

test('saveAnswer does nothing without Redis', async () => {
  await saveAnswer(null, 'key', { answer: 'Hi', sources: [] }) // must not throw
})

test('a damaged saved value is ignored', async () => {
  const redis = fakeRedis()
  await redis.set('key', { nothing: true })
  assert.equal(await getCachedAnswer(redis, 'key'), null)
  await redis.set('key', 'just text')
  assert.equal(await getCachedAnswer(redis, 'key'), null)
})

test('a Redis problem never breaks reading or saving', async () => {
  const broken = {
    get: async () => { throw new Error('Redis is down') },
    set: async () => { throw new Error('Redis is down') },
  }
  await quietly(async () => {
    assert.equal(await getCachedAnswer(broken, 'key'), null)
    await saveAnswer(broken, 'key', { answer: 'Hi', sources: [] }) // must not throw
  })
})
