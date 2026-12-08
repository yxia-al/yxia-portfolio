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

// Words that show the visitor is asking about Alexis or this website.
// The search uses this to decide how much proof a question needs (see searchKnowledge),
// and api/chat.js uses it to pick the right message when nothing is found.
export const ABOUT_ALEXIS_PATTERN = /\b(alexis|she|her|hers|portfolio|website|site)\b/i

// A question that does NOT talk about Alexis (no "she", "her", "Alexis", "portfolio"...)
// must prove it is about her notes in another way: EVERY word of the question must exist
// in the knowledge base, and the best entry must score at least this many points.
// Example: "Write a Python script" only shares the word "python" with the notes, so it
// is turned away. "Tell me about DriveWise" has no "she", but every word matches.
const MIN_SCORE_WITHOUT_ALEXIS_WORD = 5

// SCORE CUTOFF: after the entries are sorted by points, we do not always keep the top 4.
// An entry is kept only when it has at least this share of the BEST entry's points
// (0.4 = 40%), and at least 2 points (one lonely matching word is usually noise).
// Example: for "Tell me about Each-R" the best entry has 6 points, so entries with
// fewer than 2.4 points are dropped. If the best entry itself has fewer than 2 points,
// we keep what we have, so a question with only one weak match still gets its entry.
// Fewer, closer entries mean a shorter prompt, fewer stray facts in the answer, and
// sources that really were used.
const KEEP_SHARE_OF_BEST = 0.4
const MIN_ENTRY_SCORE = 2

// The projects a visitor can name in a question. If a question names exactly ONE of them,
// the entries of the OTHER project are left out (see searchKnowledge). The patterns also
// accept "each r", "drive wise" and the typo "drivewize".
export const PROJECT_NAMES = {
  'each-r': /\beach[-\s]?r\b/i,
  drivewise: /\bdrive[-\s]?wi[sz]e\b/i,
}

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

// Every word that appears anywhere in the knowledge base (tags, titles and texts).
const knownWords = new Set(index.flatMap((item) => [...item.tags, ...item.title, ...item.text]))

// The search itself. Give it the visitor's question, get back the best entries.
// "limit" is how many entries we keep (the top 4 by default).
export function searchKnowledge(question, limit = 4) {
  // the useful words of the question (new Set removes repeated words)
  const questionWords = [...new Set(words(question))]

  // does the question name exactly one project? Then only that project's entries (and the
  // entries that belong to no project) may be used.
  const named = Object.keys(PROJECT_NAMES).filter((id) => PROJECT_NAMES[id].test(question))
  const focus = named.length === 1 ? named[0] : null
  const candidates = focus
    ? index.filter((item) => !item.entry.project || item.entry.project === focus)
    : index

  // give every entry its points
  const scored = candidates.map((item) => {
    let score = 0
    for (const word of questionWords) {
      if (item.tags.has(word)) score += 3 // a tag match counts the most
      if (item.title.has(word)) score += 2
      if (item.text.has(word)) score += 1
    }
    return { entry: item.entry, score }
  })

  const ranked = scored
    .filter((result) => result.score > 0) // no points = not relevant, drop it
    .sort((a, b) => b.score - a.score) // highest score first

  // nothing matched at all
  if (ranked.length === 0) return ranked

  // score cutoff: keep only entries close to the best one (see KEEP_SHARE_OF_BEST above),
  // then keep at most "limit" of them
  const best = ranked[0].score
  const cutoff = Math.max(Math.min(best, MIN_ENTRY_SCORE), best * KEEP_SHARE_OF_BEST)
  const results = ranked.filter((result) => result.score >= cutoff).slice(0, limit)

  // the question talks about Alexis, or names one of her projects: one matching word is
  // enough
  if (ABOUT_ALEXIS_PATTERN.test(question) || named.length > 0) return results

  // the question does not mention Alexis: ask for more proof, so questions that only
  // share one word with the notes ("Write a Python script") do not reach the AI
  const everyWordKnown = questionWords.every((word) => knownWords.has(word))
  if (everyWordKnown && results[0].score >= MIN_SCORE_WITHOUT_ALEXIS_WORD) return results

  return []
}
