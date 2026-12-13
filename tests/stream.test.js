// Offline checks for the streaming helpers (src/lib/stream.js). No network at all.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { readModelStream, createStreamCleaner } from '../src/lib/stream.js'

// builds a stream of bytes, cut where we say (so we can cut in the middle of a line)
function bytes(parts) {
  const encoder = new TextEncoder()
  return new ReadableStream({
    start(controller) {
      for (const part of parts) controller.enqueue(encoder.encode(part))
      controller.close()
    },
  })
}
const line = (text) => `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`

async function collect(body) {
  const pieces = []
  for await (const piece of readModelStream(body)) pieces.push(piece)
  return pieces
}

test('the pieces of text are read in order and [DONE] ends the stream', async () => {
  const pieces = await collect(bytes([line('Hello '), line('world'), 'data: [DONE]\n\n', line('never read')]))
  assert.deepEqual(pieces, ['Hello ', 'world'])
})

test('a line that arrives cut in two chunks is put back together', async () => {
  const whole = line('Hello there')
  const pieces = await collect(bytes([whole.slice(0, 20), whole.slice(20), 'data: [DONE]\n\n']))
  assert.deepEqual(pieces, ['Hello there'])
})

test('a letter cut in two chunks is not damaged', async () => {
  const encoder = new TextEncoder()
  const all = encoder.encode(line('café'))
  const cut = all.length - 6 // inside the "é" (two bytes)
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(all.slice(0, cut))
      controller.enqueue(all.slice(cut))
      controller.close()
    },
  })
  assert.deepEqual(await collect(stream), ['café'])
})

test('"still here" lines, empty pieces and unreadable lines are skipped', async () => {
  const pieces = await collect(bytes([': OPENROUTER PROCESSING\n\n', line(''), 'data: {not json\n\n', line('ok'), 'data: [DONE]\n\n']))
  assert.deepEqual(pieces, ['ok'])
})

test('an error in the middle of the stream is thrown', async () => {
  await assert.rejects(
    collect(bytes([line('Hi '), `data: ${JSON.stringify({ error: { message: 'boom' } })}\n\n`])),
    /boom/,
  )
})

// the cleaning function of the tests: removes stars and turns a web address into a pointer
const clean = (text) => text.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\*+/g, '').replace(/\b(?:https?:\/\/|www\.)\S+/gi, 'the Projects section').trim()

function runCleaner(pieces) {
  const cleaner = createStreamCleaner(clean)
  const out = pieces.map((piece) => cleaner.push(piece))
  out.push(cleaner.finish())
  return out
}

test('the cleaner only gives out complete words, and the pieces add up to the cleaned text', () => {
  const out = runCleaner(['She us', 'es Rea', 'ct and ', 'Tailwind.'])
  assert.equal(out.join(''), 'She uses React and Tailwind.')
  assert.equal(out[0], 'She') // "us" is not a complete word yet, so it waits
})

test('a web address cut in pieces is replaced as a whole', () => {
  const out = runCleaner(['See https://each-', 'r.vercel', '.app/ for it'])
  assert.equal(out.join(''), 'See the Projects section for it')
  assert.ok(!out.join('').includes('http'))
})

test('stars cut in two pieces are removed', () => {
  const out = runCleaner(['A *', '*bold** word'])
  assert.equal(out.join(''), 'A bold word')
})

test('text inside an unfinished thinking block is not shown', () => {
  const out = runCleaner(['<think>I am ', 'thinking now </think>The answer ', 'is here.'])
  assert.equal(out.join(''), 'The answer is here.')
})
