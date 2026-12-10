// THE CONTACT FORM (the server part). Version 1.
//
// A visitor fills the form on the page. The page sends the three fields here, and this
// function sends YOU an email through Resend. The Resend key and your email address live in
// environment variables (.env.local on your computer, the Vercel settings online). They are
// never written in the code, because this repository is public.
//
// Why the checks are here and not only in the form: anyone can call /api/contact directly,
// without our form (a script, for example). The form is only a convenience for people. So
// every protection must live in this function.
//
// The order of the steps matters. The cheap checks come first, the ones that cost something
// (Redis, the email) come last:
//   1. only POST
//   2. clean and check the fields          (nothing is used up if they are wrong)
//   3. honeypot: a bot gets a fake "success" and nothing is sent
//   4. limit per visitor                   (Redis)
//   5. is everything set up?
//   6. daily cap for the whole site        (Redis)
//   7. send the email through Resend

import { createRedis, getClientIp } from '../src/lib/limits.js'
import {
  createContactLimiters,
  checkContactLimits,
  contactLimitMessage,
  reserveEmail,
  CONTACT_LIMITS,
} from '../src/lib/contactlimits.js'
import { validateContact } from '../src/lib/contactcheck.js'

const RESEND_URL = 'https://api.resend.com/emails'

// The visitor sees these messages. The real reason goes only to our logs.
const NOT_AVAILABLE = 'The contact form is not available right now. Please try again later.'
const NOT_SENT = 'Your message could not be sent. Please try again later.'

const redis = createRedis()
const limiters = createContactLimiters(redis)

// The email we send to ourselves. It is PLAIN TEXT on purpose: if it were HTML, a visitor
// could write HTML tags in the message and they would show up in the email.
function buildEmail({ name, email, message }, to) {
  return {
    // onboarding@resend.dev is Resend's test sender. It works without a verified domain, but
    // it can only send to the email address of your own Resend account.
    from: 'Portfolio Contact <onboarding@resend.dev>',
    to: [to],
    // when you press Reply, the answer goes to the visitor, not to Resend
    reply_to: email,
    subject: `Portfolio message from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  }
}

// The function that handles one request. The Redis connection and the counters are passed in
// ("services") so the offline tests can give it fake ones.
async function handleContact(req, res, { redis, limiters, dailyCap = CONTACT_LIMITS.dailyCap }) {
  // 1. only POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Please use POST.' })
  }

  // 2. clean and check what the visitor sent
  const check = validateContact(req.body)

  // 3. honeypot. A bot filled the hidden field. We answer "ok" so it thinks it worked and
  // does not try something else, but nothing is sent and nothing is counted.
  if (check.isBot) {
    console.log('Contact form: honeypot filled, ignored')
    return res.status(200).json({ ok: true })
  }

  if (!check.ok) {
    return res.status(400).json({ error: 'Please check the form and try again.', errors: check.errors })
  }

  // 4. the limit per visitor. We never write the visitor's address in the logs.
  const limit = await checkContactLimits(limiters, getClientIp(req))
  if (!limit.allowed) {
    console.log('Contact limit reached:', limit.reason)
    res.setHeader('Retry-After', String(limit.retryAfterSeconds))
    if (limit.reason === 'redis-error') {
      return res.status(503).json({ error: NOT_AVAILABLE })
    }
    return res.status(429).json({ error: contactLimitMessage(limit) })
  }

  // 5. is it set up? (before the cap, so a missing setting does not use up a slot)
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  if (!apiKey || !to) {
    console.error('Contact form is not set up: RESEND_API_KEY or CONTACT_TO_EMAIL is missing')
    return res.status(500).json({ error: NOT_AVAILABLE })
  }

  // 6. the daily cap for the whole site, so Resend's 100 per day never runs out
  const slot = await reserveEmail(redis, { cap: dailyCap })
  if (!slot.allowed) {
    console.log('Email refused:', slot.reason)
    return res.status(503).json({ error: NOT_AVAILABLE })
  }

  // 7. send the email. Only the status code is logged, never the key.
  try {
    const response = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(buildEmail(check.values, to)),
      signal: AbortSignal.timeout(10_000), // do not wait forever
    })
    if (!response.ok) {
      console.error('Resend error, status', response.status, (await response.text()).slice(0, 300))
      return res.status(502).json({ error: NOT_SENT })
    }
    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Resend request failed:', error.message)
    return res.status(502).json({ error: NOT_SENT })
  }
}

// Vercel uses the default export. "makeHandler" is also exported for the offline tests.
export const makeHandler = (services) => (req, res) => handleContact(req, res, services)
export default makeHandler({ redis, limiters })
