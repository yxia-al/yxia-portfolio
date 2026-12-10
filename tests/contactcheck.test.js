// Offline checks for the contact form checks. They send no email and use no internet.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { validateContact, LIMITS } from '../src/lib/contactcheck.js'

// a message that is fine, which the tests change one field at a time
const good = {
  name: 'Ana Reyes',
  email: 'ana@example.com',
  message: 'Hello Alexis, I saw your portfolio and I would like to talk.',
}

test('a normal message is accepted and comes back cleaned', () => {
  const result = validateContact(good)
  assert.equal(result.ok, true)
  assert.deepEqual(result.errors, {})
  assert.deepEqual(result.values, good)
  assert.equal(result.isBot, false)
})

test('extra spaces around the fields are removed', () => {
  const result = validateContact({ name: '  Ana   Reyes  ', email: '  ana@example.com ', message: `   ${good.message}   ` })
  assert.equal(result.ok, true)
  assert.equal(result.values.name, 'Ana Reyes')
  assert.equal(result.values.email, 'ana@example.com')
  assert.equal(result.values.message, good.message)
})

test('a missing field gives an error for that field only', () => {
  for (const field of ['name', 'email', 'message']) {
    const result = validateContact({ ...good, [field]: '' })
    assert.equal(result.ok, false)
    assert.deepEqual(Object.keys(result.errors), [field])
  }
})

test('a body that is not an object does not break anything', () => {
  for (const body of [undefined, null, 'text', 42, [], true]) {
    const result = validateContact(body)
    assert.equal(result.ok, false)
    assert.deepEqual(Object.keys(result.errors).sort(), ['email', 'message', 'name'])
    assert.equal(result.isBot, false)
  }
})

test('fields that are not text count as empty', () => {
  const result = validateContact({ name: 42, email: ['ana@example.com'], message: { text: good.message } })
  assert.equal(result.ok, false)
  assert.deepEqual(Object.keys(result.errors).sort(), ['email', 'message', 'name'])
})

test('the name: up to 80 characters', () => {
  assert.equal(validateContact({ ...good, name: 'a'.repeat(LIMITS.nameMax) }).ok, true)
  assert.equal(validateContact({ ...good, name: 'a'.repeat(LIMITS.nameMax + 1) }).ok, false)
})

test('line breaks in the name become one space (no hidden email lines)', () => {
  const result = validateContact({ ...good, name: 'Ana\r\nBcc: someone@example.com' })
  assert.equal(result.ok, true)
  assert.equal(result.values.name, 'Ana Bcc: someone@example.com')
  assert.doesNotMatch(result.values.name, /[\r\n]/)
})

test('good email addresses are accepted', () => {
  for (const email of ['ana@example.com', 'ana.reyes+portfolio@mail.example.co.ph', 'a@b.c']) {
    assert.equal(validateContact({ ...good, email }).ok, true, email)
  }
})

test('bad email addresses are refused', () => {
  for (const email of ['ana', 'ana@', '@example.com', 'ana@example', 'ana example@x.com', 'ana@@example.com']) {
    const result = validateContact({ ...good, email })
    assert.equal(result.ok, false, email)
    assert.ok(result.errors.email, email)
  }
})

test('a second address hidden after a line break makes the email invalid', () => {
  const result = validateContact({ ...good, email: 'ana@example.com\nBcc: evil@example.com' })
  assert.equal(result.ok, false)
  assert.ok(result.errors.email)
})

test('an email longer than 254 characters is refused', () => {
  const long = `${'a'.repeat(250)}@example.com`
  assert.equal(validateContact({ ...good, email: long }).ok, false)
})

test('the message: between 10 and 2000 characters', () => {
  assert.equal(validateContact({ ...good, message: 'a'.repeat(LIMITS.messageMin - 1) }).ok, false)
  assert.equal(validateContact({ ...good, message: 'a'.repeat(LIMITS.messageMin) }).ok, true)
  assert.equal(validateContact({ ...good, message: 'a'.repeat(LIMITS.messageMax) }).ok, true)
  assert.equal(validateContact({ ...good, message: 'a'.repeat(LIMITS.messageMax + 1) }).ok, false)
})

test('the message keeps its line breaks and loses other hidden characters', () => {
  const result = validateContact({ ...good, message: 'First line.\r\nSecond line.\u0007\nThird line.' })
  assert.equal(result.ok, true)
  assert.equal(result.values.message, 'First line.\nSecond line.\nThird line.')
})

test('a message of only spaces is empty', () => {
  const result = validateContact({ ...good, message: ' '.repeat(50) })
  assert.equal(result.ok, false)
  assert.ok(result.errors.message)
})

test('the hidden website field marks a bot', () => {
  assert.equal(validateContact({ ...good, website: 'https://spam.example' }).isBot, true)
  assert.equal(validateContact({ ...good, website: '' }).isBot, false)
  assert.equal(validateContact({ ...good, website: '   ' }).isBot, false)
  assert.equal(validateContact({ ...good }).isBot, false)
})

test('a huge message is handled quickly', () => {
  const started = Date.now()
  const result = validateContact({ ...good, message: 'x'.repeat(5_000_000) })
  assert.equal(result.ok, false)
  assert.ok(Date.now() - started < 200)
})

test('the error messages are friendly and plain', () => {
  const result = validateContact({})
  for (const message of Object.values(result.errors)) {
    assert.match(message, /^Please /)
  }
})
