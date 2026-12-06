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
// This file only decides and builds the text. api/chat.js uses it.

import { PROJECT_NAMES } from './search.js'

// how many earlier questions we keep, and how long each one may be (same limit as a question)
export const MAX_HISTORY = 2
const MAX_LENGTH = 300

// Words that point back to something said before: "it", "that", "they"...
// ("she" and "her" are NOT here: they point to Alexis, who is always the topic.)
const REFERENCE_WORDS = /\b(it|its|that|this|those|these|them|they|their|there)\b/i

// Ways a follow up often starts: "And the skills?", "What about education?", "Tell me more"
const FOLLOW_UP_START = /^\s*(and|also|what about|how about|tell me more|more)\b/i

// Cleans the earlier questions that the website sends: only text, no empty ones, short
// enough, and only the last few. Anything else is ignored, so a bad request cannot break
// the search.
export function cleanHistory(history) {
  if (!Array.isArray(history)) return []
  return history
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '' && item.length <= MAX_LENGTH)
    .slice(-MAX_HISTORY)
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
  const earlier = cleanHistory(history)
  if (earlier.length === 0 || !isFollowUp(question)) return question.trim()
  return [...earlier, question.trim()].join(' ')
}
