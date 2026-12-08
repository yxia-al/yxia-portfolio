// SECTIONS: the parts of the page that the chat can send a visitor to.
// The key is the id of the section in the page (<section id="projects">), the value is the
// name shown on the chip. Every knowledge entry says in its "section" field which one it
// belongs to (see src/data/knowledge.js).

import { knowledge } from '../data/knowledge.js'

export const SECTIONS = {
  about: 'About',
  projects: 'Projects',
  skills: 'Skills',
  education: 'Education',
  certificates: 'Certificates',
  contact: 'Contact',
}

// Turns the titles of the entries an answer was based on into the chips to show:
// one chip per section, in the order they first appear, with no repeats.
// Example: "Project: Each-R", "Alexis role in Each-R" and "About Alexis" become
// [{ id: 'projects', label: 'Projects' }, { id: 'about', label: 'About' }].
// A title that is not known, or an entry with no section of its own, makes no chip.
export function sectionsForTitles(titles) {
  if (!Array.isArray(titles)) return []
  const ids = []
  for (const title of titles) {
    const id = knowledge.find((entry) => entry.title === title)?.section
    if (id && SECTIONS[id] && !ids.includes(id)) ids.push(id)
  }
  return ids.map((id) => ({ id, label: SECTIONS[id] }))
}
