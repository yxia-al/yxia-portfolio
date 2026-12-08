// FOLLOW UP QUESTIONS (Sir Carlo's second point: "memory for follow ups").
//
// The problem: every question is searched on its own. After "What did she build?", the
// question "What technologies did it use?" has no idea what "it" is, so the search finds
// nothing useful.
//
// The fix (light, because the model is small and the free requests are few): when a question
// LOOKS like a follow up, the search also uses the visitor's last questions. No extra AI
// request is needed, and the AI model still gets only the found entries.
//
// IMPORTANT: the earlier questions come from the visitor's browser, so they can say anything.
// We never trust them. They are cleaned here, and api/chat.js uses them ONLY for the search
// (where they can only pick entries from our own knowledge base). They are never written
// into the AI prompt, so nobody can slip instructions to the AI through this side door.
//
// This file only decides and builds the text. api/chat.js uses it.

import { PROJECT_NAMES } from './search.js'
import { normalizeQuestion } from './cache.js'

// how many earlier questions we keep, and how long each one may be (same limit as a question)
export const MAX_HISTORY = 2
const MAX_LENGTH = 300

// of everything the website sends, only the newest items are even looked at
const LOOKED_AT = 10

// Words that point back to something said before: "it", "that", "they"...
// ("she" and "her" are NOT here: they point to Alexis, who is always the topic.)
const REFERENCE_WORDS = /\b(it|its|that|this|those|these|them|they|their|there)\b/i

// Ways a follow up often starts: "And the skills?", "What about education?", "Tell me more"
const FOLLOW_UP_START = /^\s*(and|also|what about|how about|tell me more|more)\b/i

// Cleans the earlier questions that the website sends:
//   - only the newest few are looked at
//   - only text; line breaks and other control characters become one space
//   - no empty ones, none longer than a question may be
//   - a question that is repeated counts once, and a question that is the same as the current
//     one is dropped (so "Try again" does not repeat the question)
// Anything else is ignored, so a bad request cannot break the search. Oldest first.
export function cleanHistory(history, currentQuestion = '') {
  if (!Array.isArray(history)) return []

  const seen = new Set()
  const current = normalizeQuestion(String(currentQuestion))
  if (current) seen.add(current)

  const kept = []
  // newest first, so when a question is repeated, the newest copy is the one we keep
  for (const item of history.slice(-LOOKED_AT).reverse()) {
    if (typeof item !== 'string') continue
    const text = item.replace(/[\p{Cc}\s]+/gu, ' ').trim()
    if (text === '' || text.length > MAX_LENGTH) continue
    const key = normalizeQuestion(text)
    if (key === '' || seen.has(key)) continue
    seen.add(key)
    kept.push(text)
    if (kept.length === MAX_HISTORY) break
  }
  return kept.reverse()
}

// Does this question depend on the earlier ones?
// A question that names a project ("What about DriveWise?") is clear on its own, so it is
// NOT a follow up. Otherwise it is a follow up when it points back ("it", "that"...) or
// starts like one ("And...", "What about...").
export function isFollowUp(question) {
  if (Object.values(PROJECT_NAMES).some((pattern) => pattern.test(question))) return false
  return REFERENCE_WORDS.test(question) || FOLLOW_UP_START.test(question)
}

// The text that is SEARCHED (and used for the saved answer). For a follow up it is the
// earlier questions plus the new one. For any other question it is just the question.
export function buildSearchText(question, history) {
  const earlier = cleanHistory(history, question)
  if (earlier.length === 0 || !isFollowUp(question)) return question.trim()
  return [...earlier, question.trim()].join(' ')
}
