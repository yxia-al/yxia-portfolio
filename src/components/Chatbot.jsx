import { useState, useEffect, useRef } from 'react'
import bunnyIcon from '../assets/images/bunny-chat-icon.svg'

// ---------- THE CHAT ASSISTANT ----------
// A round button at the bottom right of every page. Clicking it opens a small chat window.
// Each question goes to /api/chat (the server function). That function searches the
// knowledge base and asks the AI model. This file only shows the conversation.

// the first message. It is not an AI answer, it is only a welcome text.
const welcome = {
  role: 'assistant',
  text: 'Hi! I am an AI assistant for this portfolio. Ask me about Alexis\'s projects, skills, education, certificates, or how to contact her.',
}

// buttons shown before the visitor types anything, so they know what to ask
const suggestions = [
  'What projects has Alexis built?',
  'What are her skills?',
  'Is she available for work?',
  'How can I contact her?',
]

function Chatbot() {
  // STATE: the things that change on the screen
  const [open, setOpen] = useState(false) // is the chat window open?
  const [messages, setMessages] = useState([welcome]) // the whole conversation
  const [input, setInput] = useState('') // the text in the input box
  const [loading, setLoading] = useState(false) // are we waiting for an answer?
  const [streaming, setStreaming] = useState(false) // has the answer started to arrive?
  const [lastQuestion, setLastQuestion] = useState('') // used by the "Try again" button

  // REFS: direct handles to two parts of the page
  const bottomRef = useRef(null) // an invisible spot at the end of the messages
  const inputRef = useRef(null) // the input box

  // when a message arrives (or the answer is loading), scroll to the end of the list
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, loading, open])

  // when the window opens, put the cursor in the input box
  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  // the Escape key closes the window
  useEffect(() => {
    if (!open) return
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open])

  // sends a question to the server and shows the answer
  async function ask(rawQuestion) {
    const question = rawQuestion.trim()
    if (!question || loading) return

    // The earlier questions of the visitor (the last 2 are used by the server). They let the
    // server understand a follow up like "What did it use?". We leave out this same question,
    // which is already in the list when the visitor presses "Try again".
    const history = messages
      .filter((message) => message.role === 'user' && message.text !== question)
      .map((message) => message.text)
      .slice(-2)

    setLastQuestion(question)
    // show the visitor's question right away. We also drop an old error message.
    setMessages((current) => [
      ...current.filter((message) => message.role !== 'error'),
      { role: 'user', text: question },
    ])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
        signal: AbortSignal.timeout(60000), // give up after 60 seconds
      })

      // An answer that the AI writes right now arrives piece by piece (a "stream"). Every
      // other reply (a greeting, a saved answer, an error) is one normal JSON reply.
      if (response.ok && response.headers.get('Content-Type')?.includes('ndjson')) {
        await readStreamedAnswer(response)
        return
      }

      const data = await response.json()

      if (!response.ok || !data.answer) {
        // the server says trying again will not help (no requests left): show its message
        // and no "Try again" button
        if (data.canRetry === false) {
          setMessages((current) => [
            ...current,
            { role: 'error', text: data.error, canRetry: false },
          ])
          return
        }
        throw new Error(data.error || 'No answer')
      }

      setMessages((current) => [
        ...current,
        { role: 'assistant', text: data.answer, sections: data.sections || [] },
      ])
    } catch {
      setMessages((current) => [
        ...current,
        {
          role: 'error',
          text: 'Sorry, I could not get an answer right now. Please try again in a moment.',
        },
      ])
    } finally {
      setLoading(false)
      setStreaming(false)
    }
  }

  // Reads an answer that arrives piece by piece and shows it growing in the chat.
  // Each line from the server is one small JSON object (see streamAnswer in api/chat.js):
  //   { type: 'text', text: '...' }                    a piece of the answer
  //   { type: 'done', sources: [...], sections: [...] }  the answer is finished
  //   { type: 'error', error: '...' }                  it broke in the middle
  async function readStreamedAnswer(response) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = '' // text that arrived but is not a whole line yet
    let answer = '' // the answer so far

    // shows the answer so far. The first time it adds the message, after that it only
    // changes the text of the last one.
    function showAnswer(extra = {}) {
      const text = answer // a copy of the answer as it is right now
      setMessages((current) => {
        const last = current[current.length - 1]
        const message = { role: 'assistant', text, ...extra }
        return last?.streaming ? [...current.slice(0, -1), message] : [...current, message]
      })
    }

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })

      // only the whole lines are used. The last piece may be half a line: keep it.
      const lines = buffer.split('\n')
      buffer = lines.pop()

      for (const line of lines) {
        if (line.trim() === '') continue
        const event = JSON.parse(line)

        if (event.type === 'text') {
          answer += event.text
          setStreaming(true) // the first word is here: the loading dots can go away
          showAnswer({ streaming: true })
        } else if (event.type === 'done') {
          // finished: now the "Sources" buttons can show
          showAnswer({ sections: event.sections || [] })
        } else if (event.type === 'error') {
          // keep the words that already arrived, and add the error under them
          showAnswer()
          setMessages((current) => [...current, { role: 'error', text: event.error }])
        }
      }
    }
  }

  // a source chip: close the chat window and scroll the page to that section.
  // The conversation is kept, so the visitor finds it again when the window is reopened.
  function goToSection(id) {
    setOpen(false)
    const target = document.getElementById(id)
    if (!target) return
    // a visitor who asked their device for less motion gets a jump instead of a slide
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }

  function handleSubmit(event) {
    event.preventDefault() // stops the page from reloading
    ask(input)
  }

  // the suggestion buttons only show before the visitor asked anything
  const showSuggestions = messages.length === 1 && !loading

  return (
    // z-20: above the navbar (z-10) and everything else on the page
    <div className="fixed bottom-4 right-4 z-20 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label="Chat assistant"
          // fixed + left-4 on phones: the window fills the width. From sm on: 24rem wide.
          className="fixed bottom-[6.5rem] left-4 right-4 flex h-[70vh] max-h-[34rem] flex-col overflow-hidden rounded-3xl border border-[#e8a5b5]/40 bg-blush text-ink shadow-2xl shadow-[#2a1722]/40 sm:bottom-28 sm:left-auto sm:right-6 sm:w-96"
        >
          {/* HEADER: dark plum, like the navbar */}
          <header className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#2a1722] to-[#4a2437] px-4 py-3.5 text-[#f8e8ee]">
            <div className="flex items-center gap-3">
              {/* a small avatar for the assistant */}
              <div aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-deep text-white ring-2 ring-[#e8a5b5]/50">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2z" />
                  <path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z" />
                </svg>
              </div>
              <div>
                <h2 className="font-display text-base font-semibold leading-tight">Ask about Alexis</h2>
                <p className="flex items-center gap-1.5 text-xs text-[#e8a5b5]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  AI assistant
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#e8a5b5] transition-colors hover:bg-[#e8a5b5] hover:text-[#2a1722]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          {/* MESSAGES: role="log" + aria-live make a screen reader read new messages */}
          <div role="log" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-blush to-white/60 px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <p
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-gradient-to-br from-rose-deep to-rose-dark text-white shadow-sm'
                      : message.role === 'error'
                        ? 'rounded-bl-md border border-red-300 bg-red-50 text-red-800 shadow-sm'
                        : 'rounded-bl-md border border-rose/40 bg-white text-ink shadow-sm'
                  }`}
                >
                  {message.text}
                </p>

                {/* the parts of the page the answer is based on: one chip each */}
                {message.sections?.length > 0 && (
                  <div className="mt-1 flex max-w-[85%] flex-wrap items-center gap-1.5">
                    <span className="text-xs text-ink/70">Sources:</span>
                    {message.sections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => goToSection(section.id)}
                        className="rounded-full border border-rose-deep px-3 py-1 text-xs font-medium text-rose-deep transition-colors hover:bg-rose-deep hover:text-white"
                      >
                        {section.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* a "Try again" button under an error */}
                {message.role === 'error' && message.canRetry !== false && (
                  <button
                    type="button"
                    onClick={() => ask(lastQuestion)}
                    className="mt-1 rounded-full border border-rose-deep px-3 py-1 text-xs font-medium text-rose-deep transition-colors hover:bg-rose-deep hover:text-white"
                  >
                    Try again
                  </button>
                )}
              </div>
            ))}

            {/* the loading bubble: three dots that bounce one after the other */}
            {loading && !streaming && (
              <div className="flex items-start">
                <p className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-rose/40 bg-white px-4 py-3">
                  <span className="sr-only">Thinking</span>
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      aria-hidden="true"
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-2 w-2 animate-bounce rounded-full bg-rose-dark"
                    />
                  ))}
                </p>
              </div>
            )}

            {/* the suggestion buttons */}
            {showSuggestions && (
              <div className="flex flex-wrap gap-2 pt-1">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                    className="rounded-full border border-rose-deep/50 bg-white px-3 py-3 text-left text-sm font-medium text-rose-deep transition-colors hover:bg-rose-deep hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <form onSubmit={handleSubmit} className="border-t border-rose/40 bg-white/70 px-3 pb-2 pt-3">
            <div className="flex gap-2">
              {/* text-base (16px) on phones: with a smaller text size, iPhones zoom the whole page in when the box is tapped */}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={300}
                placeholder="Ask a question..."
                aria-label="Your question"
                className="min-w-0 flex-1 rounded-full border border-rose/60 bg-white px-4 py-2.5 text-base outline-none placeholder:text-ink/70 sm:text-sm focus:border-rose-deep focus:ring-2 focus:ring-rose/40"
              />
              <button
                type="submit"
                disabled={loading || input.trim() === ''}
                aria-label="Send question"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-deep to-rose-dark text-white shadow-md transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
            </div>
            <p className="mt-2 text-center text-xs leading-snug text-ink/70">
              AI answers can be wrong. Please do not share personal information.
            </p>
          </form>
        </section>
      )}

      {/* THE ROUND BUTTON that opens and closes the window. The bunny drawing is the button itself. */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        aria-expanded={open}
        className="flex h-[84px] w-[84px] items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-deep"
      >
        {/* alt is empty because the button already has a label; "pixelated" keeps the pixels sharp */}
        <img src={bunnyIcon} alt="" className="h-full w-full drop-shadow-lg [image-rendering:pixelated]" />
      </button>
    </div>
  )
}

export default Chatbot
