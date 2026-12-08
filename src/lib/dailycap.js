// DAILY CAP for the whole site (Sir Carlo's point: "add a global daily cap").
//
// The limit per visitor (src/lib/limits.js) counts questions for ONE internet address. But
// someone who changes address (a VPN, many proxies) looks like a new visitor each time, and
// could still use up the 50 free AI requests of the day. This file adds ONE counter for
// everybody together: when it reaches the cap, the AI is not asked any more that day.
//
// Rules:
//   - It counts only real AI calls. A saved answer (cache hit), a greeting and a fixed reply
//     never reach this file, so they never count.
//   - The cap is below 50: a few requests stay free for the owner's own tests and for the
//     automatic second try when the AI is busy.
//   - The day is counted in UTC. OpenRouter starts a new day at 00:00 UTC, which is 8:00 AM
//     in the Philippines, so our counter starts again at the same moment.
//   - If Redis is set up but fails, the answer is "no" (FAIL CLOSED). Without a working
//     counter we cannot protect the free requests, so we do not call the AI.
//   - If Redis is not set up at all (for example on a computer without the settings), the
//     cap is skipped, so the chatbot still works for local tests.

export const DAILY_CAP = 40

// the counter is kept for two days, then Redis forgets it by itself
const KEEP_SECONDS = 2 * 24 * 60 * 60

// The name of today's counter inside Redis, for example "portfolio:ai-calls:2026-12-08".
// "now" can be given by the tests.
export function dailyKey(now = new Date()) {
  return `portfolio:ai-calls:${now.toISOString().slice(0, 10)}` // the UTC date: YYYY-MM-DD
}

// Asks for permission to make ONE AI call. It adds 1 to today's counter and checks the
// result. "incr" is one single step in Redis, so two visitors at the same moment can never
// get the same number.
// Returns { allowed: true } or { allowed: false, reason: 'cap' | 'redis-error' }.
export async function reserveAiCall(redis, { cap = DAILY_CAP, now = new Date() } = {}) {
  if (!redis) return { allowed: true } // not set up: the cap is skipped

  try {
    const key = dailyKey(now)
    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, KEEP_SECONDS) // the first call of the day sets the timer
    if (count > cap) return { allowed: false, reason: 'cap' }
    return { allowed: true }
  } catch (error) {
    console.error('Daily cap check failed, the AI is not called:', error.message)
    return { allowed: false, reason: 'redis-error' }
  }
}
