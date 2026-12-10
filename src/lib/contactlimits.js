// LIMITS for the contact form. They protect two things:
//   1. Your inbox: one visitor cannot send you a flood of messages.
//   2. Your Resend account: the free plan allows only 100 emails per day, for everybody
//      together. If a script used them all, a real message (a recruiter, for example) could
//      not be sent any more.
//
// It works like the chatbot limits (src/lib/limits.js and src/lib/dailycap.js), with two
// differences:
//   - The numbers are much smaller. A real person sends one message, maybe two.
//   - If Redis is set up but fails, we do NOT send (FAIL CLOSED). The chatbot lets questions
//     through in that case, but here a failure could let a flood of emails through.
//   - If Redis is not set up at all (your computer without the settings), nothing is
//     checked, so you can still test the form locally.

import { Ratelimit } from '@upstash/ratelimit'

export const CONTACT_LIMITS = {
  perHour: 3, // messages from one visitor (one IP address) in one hour
  perDay: 5, // messages from one visitor in one day
  dailyCap: 30, // emails for the whole site in one UTC day (Resend allows 100)
}

// two counters for one visitor. "prefix" is the start of the names inside Redis, different
// from the chatbot's, so the two never mix.
export function createContactLimiters(redis) {
  if (!redis) return null
  return {
    hour: new Ratelimit({
      redis,
      prefix: 'portfolio:contact-hour',
      limiter: Ratelimit.slidingWindow(CONTACT_LIMITS.perHour, '1 h'),
    }),
    day: new Ratelimit({
      redis,
      prefix: 'portfolio:contact-day',
      limiter: Ratelimit.slidingWindow(CONTACT_LIMITS.perDay, '1 d'),
    }),
  }
}

// May this visitor send one more message?
// Returns { allowed: true } or { allowed: false, reason, retryAfterSeconds }.
// "reason" is 'hour', 'day', or 'redis-error' (Redis failed, so we say no).
export async function checkContactLimits(limiters, ip) {
  if (!limiters) return { allowed: true } // not set up: nothing is checked

  try {
    for (const window of ['hour', 'day']) {
      const result = await limiters[window].limit(ip)
      if (!result.success) {
        const seconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))
        return { allowed: false, reason: window, retryAfterSeconds: seconds }
      }
    }
    return { allowed: true }
  } catch (error) {
    console.error('Contact limit check failed, the message is not sent:', error.message)
    return { allowed: false, reason: 'redis-error', retryAfterSeconds: 60 }
  }
}

// The friendly message for a visitor who is over the limit.
export function contactLimitMessage(result) {
  if (result.reason === 'day') {
    return 'You have already sent several messages today. Please try again tomorrow.'
  }
  return 'You have sent several messages in a short time. Please try again in a while.'
}

// the counter for the whole site, named after the UTC date, like "portfolio:emails:2026-12-10"
export function emailKey(now = new Date()) {
  return `portfolio:emails:${now.toISOString().slice(0, 10)}`
}

const KEEP_SECONDS = 2 * 24 * 60 * 60

// Asks for permission to send ONE email, and counts it. Same idea as reserveAiCall:
// "incr" adds 1 in one single step, so two visitors at the same moment cannot get the same
// number. Returns { allowed: true } or { allowed: false, reason: 'cap' | 'redis-error' }.
export async function reserveEmail(redis, { cap = CONTACT_LIMITS.dailyCap, now = new Date() } = {}) {
  if (!redis) return { allowed: true }

  try {
    const key = emailKey(now)
    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, KEEP_SECONDS)
    if (count > cap) return { allowed: false, reason: 'cap' }
    return { allowed: true }
  } catch (error) {
    console.error('Email cap check failed, the message is not sent:', error.message)
    return { allowed: false, reason: 'redis-error' }
  }
}
