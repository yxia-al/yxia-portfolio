// SEARCH: finds the knowledge entries that best match a visitor's question.
// This runs on EVERY question. Nothing here is a fixed answer.

import { knowledge } from '../data/knowledge.js'

// Very common words that say nothing about the topic. We ignore them.
// Note: "alexis" is ignored too, because it is in almost every entry and would not
// help to tell the entries apart.
const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'do', 'does', 'did', 'have', 'has',
  'you', 'your', 'her', 'she', 'he', 'his', 'they', 'it', 'its', 'of', 'to', 'in', 'on',
  'for', 'and', 'or', 'with', 'me', 'my', 'can', 'tell', 'what', 'which', 'how', 'any',
  'alexis', 'drilon',
])

// Turns a text into a clean list of useful words:
// 1) lowercase  2) keep only letters and digits  3) drop tiny and common words
// 4) shorten plurals: "projects" becomes "project" and "studies" becomes "study", so a
//    word in the question matches the same word in the entries
function words(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((word) => word.length >= 2 && !STOPWORDS.has(word))
    .map((word) => {
      if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y'
      return word.length > 3 && word.endsWith('s') ? word.slice(0, -1) : word
    })
}

// Prepares every entry ONE time, when the page loads: its tag words, title words
// and text words, each stored as a Set (a Set can answer "is this word in here?" fast).
const index = knowledge.map((entry) => ({
  entry,
  tags: new Set(words(entry.tags.join(' '))),
  title: new Set(words(entry.title)),
  text: new Set(words(entry.text)),
}))

// The search itself. Give it the visitor's question, get back the best entries.
// "limit" is how many entries we keep (the top 4 by default).
export function searchKnowledge(question, limit = 4) {
  // the useful words of the question (new Set removes repeated words)
  const questionWords = [...new Set(words(question))]

  // give every entry its points
  const scored = index.map((item) => {
    let score = 0
    for (const word of questionWords) {
      if (item.tags.has(word)) score += 3 // a tag match counts the most
      if (item.title.has(word)) score += 2
      if (item.text.has(word)) score += 1
    }
    return { entry: item.entry, score }
  })

  return scored
    .filter((result) => result.score > 0) // no points = not relevant, drop it
    .sort((a, b) => b.score - a.score) // highest score first
    .slice(0, limit) // keep only the top ones
}
