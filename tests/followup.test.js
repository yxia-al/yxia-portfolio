// Offline checks for follow up questions (src/lib/followup.js).
// They use the real search and the real knowledge base, but no AI request.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_HISTORY, cleanHistory, isFollowUp, buildSearchText } from '../src/lib/followup.js'
import { searchKnowledge } from '../src/lib/search.js'

const titles = (text) => searchKnowledge(text, 4).map((r) => r.entry.title)

test('only the last 2 earlier questions are kept', () => {
  assert.equal(MAX_HISTORY, 2)
  assert.deepEqual(cleanHistory(['a', 'b', 'c', 'd']), ['c', 'd'])
})

test('cleanHistory ignores anything that is not usable', () => {
  assert.deepEqual(cleanHistory(undefined), [])
  assert.deepEqual(cleanHistory('not a list'), [])
  assert.deepEqual(cleanHistory({ 0: 'x' }), [])
  assert.deepEqual(cleanHistory([1, null, '   ', '', { a: 1 }, ' ok ']), ['ok'])
  assert.deepEqual(cleanHistory(['x'.repeat(301), 'fine']), ['fine'])
})

test('line breaks and control characters in an earlier question become one space', () => {
  assert.deepEqual(cleanHistory(['first line\nsecond\tline\u0000third   word']), ['first line second line third word'])
})

test('a question that is repeated counts once, and the newest copy is kept', () => {
  assert.deepEqual(cleanHistory(['What are her skills?', 'Where did she study?', 'what are her SKILLS']), [
    'Where did she study?',
    'what are her SKILLS',
  ])
})

test('an earlier question that is the same as the current one is dropped', () => {
  assert.deepEqual(cleanHistory(['Tell me about Each-R', 'What did it use?'], 'what did it use'), ['Tell me about Each-R'])
  assert.equal(buildSearchText('What did it use?', ['What did it use?']), 'What did it use?')
})

test('only the newest items of a huge history are looked at', () => {
  const huge = Array.from({ length: 100000 }, (_, i) => `question ${i}`)
  assert.deepEqual(cleanHistory(huge), ['question 99998', 'question 99999'])
})

test('a question that points back is a follow up', () => {
  for (const q of [
    'What technologies did it use?',
    'Is that deployed?',
    'Who built them?',
    'What did she use there?',
    'And her education?',
    'What about certificates?',
    'Tell me more',
  ]) {
    assert.equal(isFollowUp(q), true, q)
  }
})

test('a question that stands on its own is not a follow up', () => {
  for (const q of [
    'What are her skills?',
    'Where did she study?',
    'What is the weather today?',
    'Tell me about DriveWise',
    'What about DriveWise?', // names a project, so it is clear by itself
    'How did she build Each-R and what does it do?',
    'Which items does she list?', // "items" must not match "it"
  ]) {
    assert.equal(isFollowUp(q), false, q)
  }
})

test('a normal question is searched as it is', () => {
  assert.equal(buildSearchText('  What are her skills? ', ['What did she build?']), 'What are her skills?')
})

test('a follow up without earlier questions is searched as it is', () => {
  assert.equal(buildSearchText('What did it use?', []), 'What did it use?')
  assert.equal(buildSearchText('What did it use?', undefined), 'What did it use?')
})

test('a follow up is searched together with the earlier questions', () => {
  assert.equal(
    buildSearchText('What technologies did it use?', ['Tell me about Each-R']),
    'Tell me about Each-R What technologies did it use?',
  )
})

test('with only 2 earlier questions kept, the oldest ones are dropped', () => {
  const text = buildSearchText('and that?', ['one', 'two', 'three'])
  assert.equal(text, 'two three and that?')
})

test('the real search: the follow up alone finds nothing useful, with the earlier question it does', () => {
  const earlier = ['Tell me about Each-R']
  const alone = titles('What technologies did it use?')
  const together = titles(buildSearchText('What technologies did it use?', earlier))
  assert.ok(together.length > 0)
  // the project that was talked about is now what the search finds
  assert.ok(together.some((t) => /each-?r/i.test(t)), together.join(' | '))
  assert.notDeepEqual(alone, together)
})

test('the real search: the project of the earlier question is kept for the follow up', () => {
  const found = searchKnowledge(buildSearchText('What was her role in it?', ['Tell me about DriveWise']), 4)
  assert.ok(found.length > 0)
  // no Each-R entry may appear, because the earlier question named DriveWise
  assert.ok(found.every((r) => r.entry.project !== 'each-r'))
})

test('an off topic question after a real one does not borrow the earlier topic', () => {
  const text = buildSearchText('What is the weather today?', ['What are her skills?'])
  assert.equal(text, 'What is the weather today?')
  assert.deepEqual(titles(text), [])
})

test('a question that names another project is not mixed with the earlier project', () => {
  const text = buildSearchText('What about DriveWise?', ['Tell me about Each-R'])
  assert.equal(text, 'What about DriveWise?')
  assert.ok(titles(text).length > 0)
})
