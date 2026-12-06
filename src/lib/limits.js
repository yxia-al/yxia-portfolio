// RATE LIMIT for the chatbot (Sir Carlo's most important point).
//
// The problem: /api/chat is a public web address. Anyone can send questions to it, and the
// free AI model allows only 50 requests per day for the whole account. A script could use
// them all in seconds.
//
// The fix: count how many questions each visitor (each IP address) sent recently. If it is
// too many, the server answers "please wait" and NEVER calls the AI.
//
// Where the counts live: in Upstash Redis, a small outside database. A Vercel function has
// no memory between calls, so a counter kept in a variable would reset all the time.
//
// This file only does the counting. api/chat.js uses it.

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

// How many questions one visitor may send. A normal visitor asks a few questions and never
// notices these numbers.
export const LIMITS = { perMinute: 5, perDay: 20 }

// Connects to Redis with the two settings that Vercel created for us.
// If a setting is missing (for example on your computer before .env.local has them),
// it returns null, and the rate limit is simply skipped.
export function createRedis(env = process.env) {
  const url = env.KV_REST_API_URL
  const token = env.KV_REST_API_TOKEN
  if (!url || !token) return null
  return new Redis({ url, token })
}

// Two limiters that both must say "ok":
//   - minute: stops fast bursts (a script)
//   - day: stops a slow, steady use of the free requests
// "slidingWindow" means the time frame moves with the clock, so there is no moment where the
// counter suddenly resets and lets a burst through. "prefix" is the start of the names used
// inside Redis, so our counters do not mix with anything else.
export function createLimiters(redis) {
  if (!redis) return null
  return {
    minute: new Ratelimit({
      redis,
      prefix: 'portfolio:minute',
      limiter: Ratelimit.slidingWindow(LIMITS.perMinute, '1 m'),
    }),
    day: new Ratelimit({
      redis,
      prefix: 'portfolio:day',
      limiter: Ratelimit.slidingWindow(LIMITS.perDay, '1 d'),
    }),
  }
}

// Finds the visitor's IP address (the "street address" we count questions for).
// Vercel puts it in the x-forwarded-for header. That header can hold several addresses
// separated by commas; the first one is the visitor.
export function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim() !== '') {
    return forwarded.split(',')[0].trim()
  }
  const realIp = req.headers?.['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim() !== '') return realIp.trim()
  return req.socket?.remoteAddress || 'unknown'
}

// Asks the limiters if this visitor may ask another question.
// It returns { allowed: true }, or { allowed: false, window, retryAfterSeconds }.
export async function checkLimits(limiters, ip) {
  // not set up (for example on your computer): do not block anything
  if (!limiters) return { allowed: true }

  try {
    for (const window of ['minute', 'day']) {
      const result = await limiters[window].limit(ip)
      if (!result.success) {
        // result.reset is the time (in milliseconds) when this visitor may ask again
        const seconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))
        return { allowed: false, window, retryAfterSeconds: seconds }
      }
    }
    return { allowed: true }
  } catch (error) {
    // If Redis has a problem, we let the question through. A problem in the counter should
    // not break the chatbot for everyone. We only log it for ourselves.
    console.error('Rate limit check failed, letting the question through:', error.message)
    return { allowed: true }
  }
}

// The friendly message the visitor sees when they are blocked.
export function limitMessage(result) {
  if (result.window === 'day') {
    return 'You have reached the daily question limit for this chatbot. Please try again tomorrow, or reach out to Alexis through the Contact section of this page.'
  }
  const wait = result.retryAfterSeconds
  return `You are asking questions very quickly. Please wait about ${wait} ${wait === 1 ? 'second' : 'seconds'} and try again.`
}
