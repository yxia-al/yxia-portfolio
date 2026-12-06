// Offline checks for the whole /api/chat flow with the rate limit and the cache.
// Everything is FAKE: a fake Redis, fake counters and a fake AI. So no real Redis, no real AI
// request, and nothing from your free 50 requests is used.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { makeHandler } from '../api/chat.js'

process.env.OPENROUTER_API_KEY = 'test-key-not-real'

// a fake Redis (a plain Map)
function fakeRedis({ broken = false } = {}) {
  const store = new Map()
  const calls = { get: 0, set: 0 }
  return {
    store,
    calls,
    get: async (key) => {
      calls.get++
      if (broken) throw new Error('Redis is down')
      return store.get(key) ?? null
    },
    set: async (key, value) => {
      calls.set++
      if (broken) throw new Error('Redis is down')
      store.set(key, value)
    },
  }
}

// fake counters: they answer "ok" or "blocked", and note the address they were asked about
function fakeLimiters({ blockMinute = false, blockDay = false } = {}) {
  const seen = []
  const make = (blocked) => ({
    limit: async (id) => {
      seen.push(id)
      return { success: !blocked, reset: Date.now() + 25_000 }
    },
  })
  return { minute: make(blockMinute), day: make(blockDay), seen }
}

// a fake AI: counts how many times it was asked
function fakeAI(text = 'She uses HTML, CSS, JavaScript, React, and Tailwind CSS.') {
  const state = { calls: 0 }
  globalThis.fetch = async () => {
    state.calls++
    return {
      ok: true,
      status: 200,
      headers: { get: () => null },
      json: async () => ({ choices: [{ message: { content: text } }] }),
      text: async () => '',
    }
  }
  return state
}

// fake request and response objects
function request(question, headers = { 'x-forwarded-for': '1.2.3.4' }) {
  return { method: 'POST', body: { question }, headers }
}
function response() {
  const res = { statusCode: 200, body: null, headers: {} }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (data) => { res.body = data; return res }
  res.setHeader = (name, value) => { res.headers[name] = value }
  return res
}
async function ask(handler, question, headers) {
  const res = response()
  await handler(request(question, headers), res)
  return res
}

test('a visitor who is over the minute limit gets a friendly 429 and the AI is never called', async () => {
  const ai = fakeAI()
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockMinute: true }) })
  const res = await ask(handler, 'What are her skills?')
  assert.equal(res.statusCode, 429)
  assert.match(res.body.error, /wait about \d+ seconds/)
  assert.equal(res.body.canRetry, false)
  assert.ok(Number(res.headers['Retry-After']) >= 1)
  assert.equal(ai.calls, 0)
})

test('a visitor who is over the day limit gets the daily message', async () => {
  const ai = fakeAI()
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockDay: true }) })
  const res = await ask(handler, 'What are her skills?')
  assert.equal(res.statusCode, 429)
  assert.match(res.body.error, /daily question limit/)
  assert.equal(ai.calls, 0)
})

test('even a greeting is blocked once the limit is reached', async () => {
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockMinute: true }) })
  assert.equal((await ask(handler, 'hi')).statusCode, 429)
})

test('the counters are asked about the visitor address, and the address is not in the answer', async () => {
  fakeAI()
  const limiters = fakeLimiters()
  const handler = makeHandler({ redis: fakeRedis(), limiters })
  const res = await ask(handler, 'hi', { 'x-forwarded-for': '9.8.7.6, 10.0.0.1' })
  assert.equal(res.statusCode, 200)
  assert.deepEqual(limiters.seen, ['9.8.7.6', '9.8.7.6']) // once for the minute, once for the day
  assert.doesNotMatch(JSON.stringify(res.body), /9\.8\.7\.6/)
})

test('a bad question is refused before the counters are used', async () => {
  const limiters = fakeLimiters()
  const handler = makeHandler({ redis: fakeRedis(), limiters })
  const res = await ask(handler, '   ')
  assert.equal(res.statusCode, 400)
  assert.equal(limiters.seen.length, 0)
})

test('the first time a question is asked the AI answers and the answer is saved', async () => {
  const ai = fakeAI()
  const redis = fakeRedis()
  const handler = makeHandler({ redis, limiters: fakeLimiters() })
  const res = await ask(handler, 'What are her skills?')
  assert.equal(res.statusCode, 200)
  assert.equal(res.headers['X-Cache'], 'MISS')
  assert.match(res.body.answer, /React/)
  assert.ok(res.body.sources.length > 0)
  assert.equal(ai.calls, 1)
  assert.equal(redis.calls.set, 1)
})

test('the same question again is answered from the cache, without asking the AI', async () => {
  const ai = fakeAI()
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() })
  const first = await ask(handler, 'What are her skills?')
  const second = await ask(handler, '  WHAT are her SKILLS?? ')
  assert.equal(second.headers['X-Cache'], 'HIT')
  assert.deepEqual(second.body, first.body)
  assert.equal(ai.calls, 1) // the AI was asked only once
})

test('a different question is not answered from the cache', async () => {
  const ai = fakeAI()
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() })
  await ask(handler, 'What are her skills?')
  await ask(handler, 'Where did she study?')
  assert.equal(ai.calls, 2)
})

test('an "I do not have that information" answer is not saved', async () => {
  const ai = fakeAI('I do not have that information about Alexis. You can ask her through the Contact section.')
  const redis = fakeRedis()
  const handler = makeHandler({ redis, limiters: fakeLimiters() })
  await ask(handler, 'What are her skills?')
  await ask(handler, 'What are her skills?')
  assert.equal(redis.calls.set, 0)
  assert.equal(ai.calls, 2) // asked again, because nothing was saved
})

test('greetings and fixed replies never touch the cache', async () => {
  const ai = fakeAI()
  const redis = fakeRedis()
  const handler = makeHandler({ redis, limiters: fakeLimiters() })
  await ask(handler, 'hi')
  await ask(handler, 'What is the weather today?') // off topic
  await ask(handler, 'What is her GPA?') // about Alexis, not in the notes
  assert.equal(redis.calls.get, 0)
  assert.equal(redis.calls.set, 0)
  assert.equal(ai.calls, 0)
})

test('if Redis is down the chatbot still answers', async () => {
  const ai = fakeAI()
  const original = console.error
  console.error = () => {}
  try {
    const handler = makeHandler({ redis: fakeRedis({ broken: true }), limiters: null })
    const res = await ask(handler, 'What are her skills?')
    assert.equal(res.statusCode, 200)
    assert.match(res.body.answer, /React/)
    assert.equal(ai.calls, 1)
  } finally {
    console.error = original
  }
})

test('with no Redis at all (for example on a computer without the settings) it works as before', async () => {
  const ai = fakeAI()
  const handler = makeHandler({ redis: null, limiters: null })
  const first = await ask(handler, 'What are her skills?')
  const second = await ask(handler, 'What are her skills?')
  assert.equal(first.statusCode, 200)
  assert.equal(first.headers['X-Cache'], 'OFF')
  assert.equal(second.statusCode, 200)
  assert.equal(ai.calls, 2) // no cache, so the AI answers both times
})

test('when OpenRouter has no requests left, the old friendly message still works', async () => {
  globalThis.fetch = async () => ({
    ok: false,
    status: 429,
    headers: { get: () => null },
    text: async () => 'limit reached',
  })
  const original = console.error
  console.error = () => {}
  try {
    const handler = makeHandler({ redis: null, limiters: null })
    const res = await ask(handler, 'What are her skills?')
    assert.equal(res.statusCode, 503)
    assert.equal(res.body.canRetry, false)
  } finally {
    console.error = original
  }
})
