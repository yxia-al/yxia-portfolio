// CHECKS for the contact form.
//
// The server never trusts what the browser sends: anyone can call /api/contact without our
// form, with anything inside. So every field is cleaned and checked here BEFORE an email is
// sent. This file is a plain function: it sends nothing and talks to nobody, so it is easy
// to test (see tests/contactcheck.test.js).

// something@something.something, with no spaces. It is deliberately simple: the only real
// proof that an address works is sending an email to it.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Limits, in characters.
export const LIMITS = { nameMax: 80, emailMax: 254, messageMin: 10, messageMax: 2000 }

// Text that must stay on ONE line (name, email): every run of spaces, tabs, line breaks and
// hidden control characters becomes a single space.
// Why it matters: a name like "Ana\nBcc: someone@x.com" could sneak a new line into the
// email we send. After this step it is just "Ana Bcc: someone@x.com".
function oneLine(value) {
  return value.replace(/[\p{Cc}\s]+/gu, ' ').trim()
}

// The message may have several lines, so line breaks stay. Every other hidden control
// character is removed.
function cleanMessage(value) {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/\p{Cc}/gu, (char) => (char === '\n' ? '\n' : ''))
    .trim()
}

// Checks what a visitor sent. It returns:
//   ok      true when every field is fine
//   errors  a short friendly message for each field that is not fine
//   values  the cleaned name, email and message (use these, never the original)
//   isBot   true when the hidden "website" field was filled. A real visitor never sees that
//           field, but a bot fills every field it finds.
export function validateContact(body) {
  const input = body && typeof body === 'object' ? body : {}

  // only text is accepted, anything else counts as empty. Very long text is cut first, so
  // a huge message cannot make the checks slow.
  const text = (value) => (typeof value === 'string' ? value.slice(0, 5000) : '')

  const name = oneLine(text(input.name))
  const email = oneLine(text(input.email))
  const message = cleanMessage(text(input.message))
  const isBot = text(input.website).trim() !== ''

  const errors = {}
  if (name.length < 1 || name.length > LIMITS.nameMax) {
    errors.name = `Please enter your name (up to ${LIMITS.nameMax} characters).`
  }
  if (email.length > LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) {
    errors.message = `Please write a message between ${LIMITS.messageMin} and ${LIMITS.messageMax} characters.`
  }

  return { ok: Object.keys(errors).length === 0, errors, values: { name, email, message }, isBot }
}
