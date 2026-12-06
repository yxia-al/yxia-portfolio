// CACHE for the chatbot's answers (Sir Carlo's second point: "caching").
//
// The idea: when someone asks "What are her skills?", we save the AI's answer in Redis.
// If the same question comes again, we return the saved answer. That means:
//   - it does not use one of the 50 free AI requests per day
//   - it is instant (the AI can take many seconds)
//
// This file only saves and reads. api/chat.js decides WHEN to use it.

import { createHash } from 'node:crypto'

// How long a saved answer is kept: one day. A short time is on purpose. If the small AI
// gave a poor answer once, it is not stuck for long.
export const CACHE_SECONDS = 24 * 60 * 60

// Makes different spellings of the same question look the same:
// "What are her SKILLS?" and "  what are her skills!! " both become "what are her skills".
export function normalizeQuestion(question) {
  return question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ') // anything that is not a letter or a digit becomes one space
    .trim()
}

// A short fingerprint of the things that decide the answer: the knowledge base and the AI's
// rules. If you change any of them, the fingerprint changes, so old saved answers are no
// longer found and the AI answers again from the new facts.
export function makeVersion(...parts) {
  return createHash('sha256').update(parts.join('\n')).digest('hex').slice(0, 10)
}

// The name of the saved answer inside Redis: the version, then a fingerprint of the question.
export function makeCacheKey(question, version) {
  const fingerprint = createHash('sha256').update(normalizeQuestion(question)).digest('hex').slice(0, 32)
  return `portfolio:answer:${version}:${fingerprint}`
}

// Looks for a saved answer. It returns { answer, sources } or null.
// If Redis is not set up or has a problem, it returns null and the AI is asked as usual.
export async function getCachedAnswer(redis, key) {
  if (!redis) return null
  try {
    const saved = await redis.get(key)
    if (saved && typeof saved.answer === 'string' && Array.isArray(saved.sources)) return saved
    return null
  } catch (error) {
    console.error('Cache read failed, asking the AI instead:', error.message)
    return null
  }
}

// Saves an answer for one day. A problem here is only logged: the visitor already has
// their answer.
export async function saveAnswer(redis, key, value) {
  if (!redis) return
  try {
    await redis.set(key, { answer: value.answer, sources: value.sources }, { ex: CACHE_SECONDS })
  } catch (error) {
    console.error('Cache save failed:', error.message)
  }
}
