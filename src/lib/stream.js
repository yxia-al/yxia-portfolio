// STREAMING helpers for the chat function (api/chat.js).
//
// When the AI is asked to "stream", it does not send the whole answer at the end. It sends
// the answer in small pieces while it is still writing. Each piece arrives as a line like:
//
//   data: {"choices":[{"delta":{"content":"She uses "}}]}
//
// and the very last line is:   data: [DONE]
//
// This file has two plain functions (no network inside), so the offline tests can use them:
//   1. readModelStream: turns those lines into the small pieces of text
//   2. createStreamCleaner: cleans the pieces before the visitor sees them

// Reads the answer of the AI piece by piece. Use it like this:
//   for await (const piece of readModelStream(response.body)) { ... }
// "body" is the stream of bytes that fetch gives us.
export async function* readModelStream(body) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = '' // text that arrived but is not a whole line yet

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    // "stream: true" keeps a character that was cut in two pieces until the rest arrives
    buffer += decoder.decode(value, { stream: true })

    // a chunk can end in the middle of a line, so we only use the whole lines
    const lines = buffer.split('\n')
    buffer = lines.pop() // the last one may be half a line: keep it for the next chunk

    for (const line of lines) {
      // lines that do not start with "data:" are only "I am still here" signals: skip them
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') return

      let parsed
      try {
        parsed = JSON.parse(data)
      } catch {
        continue // a line we cannot read: skip it
      }

      // the AI service can report a problem in the middle of the answer
      if (parsed.error) {
        throw new Error(parsed.error.message || 'The AI stopped in the middle of the answer')
      }

      const piece = parsed.choices?.[0]?.delta?.content
      if (typeof piece === 'string' && piece !== '') yield piece
    }
  }
}

// The cleaning (no markdown stars, no web addresses, plain dashes) needs a WHOLE word. If a
// web address arrives in two pieces, "https://each-" and "r.vercel.app", each piece alone
// does not look like an address. So the cleaner keeps the last, unfinished word back and
// only gives out the words that are complete.
//
// "clean" is the cleaning function of api/chat.js (cleanText). It is given to us, so this
// file does not need to know the rules.
//
//   push(piece)  adds a piece and returns the new text that is safe to show (may be '')
//   finish()     the answer is over: returns the last words that were held back
export function createStreamCleaner(clean) {
  let raw = '' // everything the AI sent so far
  let sent = '' // the cleaned text we already gave out

  // cleans "text" and returns only the part we did not give out yet
  function newPart(text) {
    const cleaned = clean(text)
    // we can only add to what was already shown, never change it
    if (!cleaned.startsWith(sent)) return ''
    const more = cleaned.slice(sent.length)
    sent = cleaned
    return more
  }

  return {
    push(piece) {
      raw += piece

      // a "thinking" block that is not closed yet is not shown: wait for its end
      if (raw.lastIndexOf('<think>') > raw.lastIndexOf('</think>')) return ''

      // the complete words end at the last space or line break
      const end = Math.max(raw.lastIndexOf(' '), raw.lastIndexOf('\n'))
      if (end === -1) return ''
      return newPart(raw.slice(0, end))
    },

    finish() {
      return newPart(raw)
    },
  }
}
