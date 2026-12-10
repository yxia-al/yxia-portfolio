// Offline checks for the whole /api/contact flow.
// Everything is FAKE: Redis, the counters and Resend. No real email is sent and nothing from
// your Resend limit (100 per day) is used.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { makeHandler } from '../api/contact.js'

const API_KEY = 'test-resend-key-not-real'
const OWNER = 'owner@example.com'
process.env.RESEND_API_KEY = API_KEY
process.env.CONTACT_TO_EMAIL = OWNER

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

// fake counters: they answer "ok" or "blocked", and note the address they were asked about
function fakeLimiters({ blockHour = false, blockDay = false, broken = false } = {}) {
  const seen = []
  const make = (blocked) => ({
    limit: async (id) => {
      if (broken) throw new Error('Redis is down')
      seen.push(id)
      return { success: !blocked, reset: Date.now() + 25_000 }
    },
  })
  return { hour: make(blockHour), day: make(blockDay), seen }
}

// a fake Resend: remembers what it was sent
function fakeResend({ status = 200, throws = false } = {}) {
  const state = { calls: 0, url: null, options: null, body: null }
  globalThis.fetch = async (url, options) => {
    state.calls++
    state.url = url
    state.options = options
    state.body = JSON.parse(options.body)
    if (throws) throw new Error('network down')
    return { ok: status < 400, status, text: async () => 'resend says: some details', json: async () => ({}) }
  }
  return state
}

const good = {
  name: 'Ana Reyes',
  email: 'ana@example.com',
  message: 'Hello Alexis, I saw your portfolio and I would like to talk.',
}

function request(body, { method = 'POST', headers = { 'x-forwarded-for': '1.2.3.4' } } = {}) {
  return { method, body, headers }
}
function response() {
  const res = { statusCode: 200, body: null, headers: {} }
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (data) => { res.body = data; return res }
  res.setHeader = (name, value) => { res.headers[name] = value }
  return res
}
async function send(handler, body, options) {
  const res = response()
  await handler(request(body, options), res)
  return res
}

// collects what is written in the logs, to check that no secret is in there
async function withLogs(run) {
  const lines = []
  const original = { log: console.log, error: console.error }
  console.log = (...args) => lines.push(args.join(' '))
  console.error = (...args) => lines.push(args.join(' '))
  try {
    const result = await run()
    return { result, logs: lines.join('\n') }
  } finally {
    console.log = original.log
    console.error = original.error
  }
}

test('only POST is accepted', async () => {
  const resend = fakeResend()
  const res = await send(makeHandler({ redis: null, limiters: null }), good, { method: 'GET' })
  assert.equal(res.statusCode, 405)
  assert.equal(resend.calls, 0)
})

test('a good message is sent: right address, reply-to, plain text, key in the header', async () => {
  const resend = fakeResend()
  const res = await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() }), good)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res.body, { ok: true })
  assert.equal(resend.calls, 1)
  assert.equal(resend.url, 'https://api.resend.com/emails')
  assert.equal(resend.options.headers.Authorization, `Bearer ${API_KEY}`)
  assert.deepEqual(resend.body.to, [OWNER])
  assert.equal(resend.body.reply_to, good.email)
  assert.match(resend.body.subject, /Ana Reyes/)
  assert.ok(resend.body.text.includes(good.message))
  assert.equal(resend.body.html, undefined) // plain text only
})

test('the visitor never sees the owner address or the key', async () => {
  fakeResend()
  const res = await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() }), good)
  const shown = JSON.stringify(res.body)
  assert.ok(!shown.includes(OWNER))
  assert.ok(!shown.includes(API_KEY))
})

test('a line break in the name cannot add a line to the subject', async () => {
  const resend = fakeResend()
  await send(makeHandler({ redis: null, limiters: null }), { ...good, name: 'Ana\r\nBcc: victim@example.com' })
  assert.doesNotMatch(resend.body.subject, /[\r\n]/)
  assert.equal(resend.body.bcc, undefined)
})

test('wrong fields give a 400 with a message per field, and nothing is used up', async () => {
  const resend = fakeResend()
  const limiters = fakeLimiters()
  const redis = fakeRedis()
  const res = await send(makeHandler({ redis, limiters }), { name: '', email: 'nope', message: 'short' })
  assert.equal(res.statusCode, 400)
  assert.deepEqual(Object.keys(res.body.errors).sort(), ['email', 'message', 'name'])
  assert.equal(resend.calls, 0)
  assert.equal(limiters.seen.length, 0)
  assert.equal(redis.store.size, 0)
})

test('a bot (hidden field filled) gets a fake success, and nothing is sent or counted', async () => {
  const resend = fakeResend()
  const limiters = fakeLimiters()
  const redis = fakeRedis()
  const res = await send(makeHandler({ redis, limiters }), { ...good, website: 'https://spam.example' })
  assert.equal(res.statusCode, 200)
  assert.deepEqual(res.body, { ok: true })
  assert.equal(resend.calls, 0)
  assert.equal(limiters.seen.length, 0)
  assert.equal(redis.store.size, 0)
})

test('the limiters are asked about the visitor address', async () => {
  fakeResend()
  const limiters = fakeLimiters()
  await send(makeHandler({ redis: fakeRedis(), limiters }), good, { headers: { 'x-forwarded-for': '9.9.9.9, 1.1.1.1' } })
  assert.deepEqual(limiters.seen, ['9.9.9.9', '9.9.9.9']) // hour and day
})

test('over the hour limit: 429, Retry-After, and no email', async () => {
  const resend = fakeResend()
  const res = await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockHour: true }) }), good)
  assert.equal(res.statusCode, 429)
  assert.ok(Number(res.headers['Retry-After']) >= 1)
  assert.match(res.body.error, /^You have sent several messages/)
  assert.equal(resend.calls, 0)
})

test('over the day limit: 429 with the "tomorrow" message', async () => {
  const resend = fakeResend()
  const res = await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockDay: true }) }), good)
  assert.equal(res.statusCode, 429)
  assert.match(res.body.error, /tomorrow/)
  assert.equal(resend.calls, 0)
})

test('if the limit counters fail, nothing is sent (fail closed)', async () => {
  const resend = fakeResend()
  const { result: res } = await withLogs(() =>
    send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ broken: true }) }), good),
  )
  assert.equal(res.statusCode, 503)
  assert.equal(resend.calls, 0)
})

test('when the site cap is reached, the email is not sent', async () => {
  const resend = fakeResend()
  const handler = makeHandler({ redis: fakeRedis(), limiters: fakeLimiters(), dailyCap: 2 })
  assert.equal((await send(handler, good)).statusCode, 200)
  assert.equal((await send(handler, good)).statusCode, 200)
  const third = await send(handler, good)
  assert.equal(third.statusCode, 503)
  assert.match(third.body.error, /not available/)
  assert.equal(resend.calls, 2)
})

test('if Redis fails at the cap, nothing is sent (fail closed)', async () => {
  const resend = fakeResend()
  const { result: res } = await withLogs(() =>
    send(makeHandler({ redis: fakeRedis({ broken: true }), limiters: fakeLimiters() }), good),
  )
  assert.equal(res.statusCode, 503)
  assert.equal(resend.calls, 0)
})

test('a missing setting gives a 500, and no cap slot is used', async () => {
  const resend = fakeResend()
  const redis = fakeRedis()
  const saved = process.env.RESEND_API_KEY
  delete process.env.RESEND_API_KEY
  try {
    const { result: res } = await withLogs(() => send(makeHandler({ redis, limiters: fakeLimiters() }), good))
    assert.equal(res.statusCode, 500)
    assert.equal(resend.calls, 0)
    assert.equal(redis.store.size, 0)
  } finally {
    process.env.RESEND_API_KEY = saved
  }
})

test('if Resend refuses, the visitor gets a simple 502 and the details stay in the logs without the key', async () => {
  fakeResend({ status: 403 })
  const { result: res, logs } = await withLogs(() =>
    send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() }), good),
  )
  assert.equal(res.statusCode, 502)
  assert.equal(res.body.error, 'Your message could not be sent. Please try again later.')
  assert.ok(!JSON.stringify(res.body).includes('resend says'))
  assert.match(logs, /Resend error, status 403/)
})

test('if the network fails, the visitor gets a simple 502', async () => {
  fakeResend({ throws: true })
  const { result: res } = await withLogs(() =>
    send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() }), good),
  )
  assert.equal(res.statusCode, 502)
})

test('the logs never contain the key, the visitor address, or the message', async () => {
  fakeResend({ status: 500 })
  const { logs } = await withLogs(async () => {
    await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters({ blockHour: true }) }), good, { headers: { 'x-forwarded-for': '7.7.7.7' } })
    await send(makeHandler({ redis: fakeRedis(), limiters: fakeLimiters() }), good, { headers: { 'x-forwarded-for': '7.7.7.7' } })
  })
  assert.ok(!logs.includes('7.7.7.7'))
  assert.ok(!logs.includes('Hello Alexis'))
  assert.ok(!logs.includes(API_KEY))
})

test('local use (no Redis, no counters): the message is still sent', async () => {
  const resend = fakeResend()
  const res = await send(makeHandler({ redis: null, limiters: null }), good)
  assert.equal(res.statusCode, 200)
  assert.equal(resend.calls, 1)
})
