// Offline checks for the source chips: which section each entry belongs to, and that those
// sections really exist in the page. They use no AI requests.
// Run in the COMMANDS terminal: node --test

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { knowledge } from '../src/data/knowledge.js'
import { SECTIONS, sectionsForTitles } from '../src/lib/sections.js'

const titleOf = (id) => knowledge.find((entry) => entry.id === id).title

test('every entry says which section it belongs to (or null)', () => {
  for (const entry of knowledge) {
    assert.ok('section' in entry, `${entry.id} has no section field`)
    assert.ok(entry.section === null || entry.section in SECTIONS, `${entry.id}: unknown section ${entry.section}`)
  }
})

test('the project entries and the role entries all point to Projects', () => {
  for (const id of ['each-r', 'drivewise', 'role-each-r', 'role-drivewise']) {
    assert.equal(knowledge.find((entry) => entry.id === id).section, 'projects')
  }
})

test('several entries of one section make one chip, in order of first appearance', () => {
  const titles = ['about', 'role-each-r', 'each-r', 'website'].map(titleOf)
  assert.deepEqual(sectionsForTitles(titles), [
    { id: 'about', label: 'About' },
    { id: 'projects', label: 'Projects' },
  ])
})

test('an entry with no section of its own makes no chip', () => {
  assert.deepEqual(sectionsForTitles([titleOf('website')]), [])
})

test('unknown titles and damaged input make no chips and never fail', () => {
  assert.deepEqual(sectionsForTitles(['Not a real title']), [])
  assert.deepEqual(sectionsForTitles(undefined), [])
  assert.deepEqual(sectionsForTitles('Education'), [])
  assert.deepEqual(sectionsForTitles([null, 42, {}]), [])
})

test('every section of a chip really exists in the page', () => {
  const files = {
    about: 'About',
    projects: 'Projects',
    skills: 'Skills',
    education: 'Education',
    certificates: 'Certificates',
    contact: 'Contact',
  }
  assert.deepEqual(Object.keys(files).sort(), Object.keys(SECTIONS).sort())
  for (const [id, file] of Object.entries(files)) {
    const code = readFileSync(new URL(`../src/components/${file}.jsx`, import.meta.url), 'utf8')
    assert.match(code, new RegExp(`id="${id}"`), `${file}.jsx has no id="${id}"`)
  }
})
