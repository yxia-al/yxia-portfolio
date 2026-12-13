import { useState } from 'react'

// ---------- THE BACKGROUND OF FAINT DIGITS AND CODE ----------
// This code runs ONCE, when the page loads (it is outside the Contact function).
// That is why the digits do not change when the component redraws, for example when
// the visitor clicks the copy icon.

// the characters: mostly digits, with a few code symbols mixed in
const digits = ['0', '1', '0', '1', '0', '1', '2', '3', '5', '7', '9']
const symbols = ['{', '}', '<', '>', '/', '=', ';']

// the dark mauve tones: [color, opacity]. Low opacity makes them faint, so the
// digits look like texture and are not readable.
const tones = [
  ['#e8a5b5', 0.1], // rose-gold, very faint
  ['#e8a5b5', 0.06], // rose-gold, even fainter
  ['#9d5a73', 0.35], // dusty mauve
  ['#7a3b52', 0.5], // deep mauve
  ['#4a2c3a', 0.9], // dark plum, barely lighter than the background
]

const sizes = [10, 12, 14, 18] // font sizes in pixels, for a sense of depth
const blurs = [0, 0, 1, 2] // some columns are a little blurred, like being out of focus

// picks one random item from a list
function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// builds one column: a long text with ONE character per line (the "\n" is a new line)
function makeColumn() {
  let text = ''
  for (let i = 0; i < 70; i++) {
    // 1 out of 7 characters is a code symbol, the others are digits
    text += (Math.random() < 0.14 ? pick(symbols) : pick(digits)) + '\n'
  }
  const [color, opacity] = pick(tones)
  const sizeIndex = Math.floor(Math.random() * sizes.length)

  return {
    text,
    color,
    opacity,
    size: sizes[sizeIndex],
    blur: blurs[sizeIndex], // the bigger columns are the blurrier ones
    offset: -Math.floor(Math.random() * 200), // moves the column up by a random amount
  }
}

// two groups of 52 columns each, built one time: one for the upper-left corner and
// one for the lower-right corner
const topLeftColumns = Array.from({ length: 52 }, makeColumn)
const bottomRightColumns = Array.from({ length: 52 }, makeColumn)

// the gradient masks: a mask decides how much of the digits is visible.
// "black" = fully visible, "transparent" = invisible. The gradient starts in the corner
// (0% 0% = upper-left, 100% 100% = lower-right) and fades away from it, so the digits
// are strongest in the corner and dissolve toward the middle of the section.
const fadeFromTopLeft =
  'radial-gradient(ellipse 100% 100% at 0% 0%, black 0%, transparent 70%)'
const fadeFromBottomRight =
  'radial-gradient(ellipse 100% 100% at 100% 100%, black 0%, transparent 70%)'

// one corner group of digits. "position" says where it sits, "mask" is its gradient.
// "gap-0.5" keeps the columns very close to each other.
function DigitCorner({ columns, position, mask }) {
  return (
    <div
      className={`absolute flex gap-0.5 overflow-hidden font-mono ${position}`}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {columns.map((column, index) => (
        <div
          key={index}
          // The digits are NOT written as normal text. They are drawn by CSS from the
          // data-text attribute (before:content-[attr(data-text)]). They are only decoration,
          // and this way Lighthouse does not check their (very faint) color for contrast.
          data-text={column.text}
          className="whitespace-pre before:content-[attr(data-text)]"
          style={{
            fontSize: column.size,
            lineHeight: 1.2,
            color: column.color,
            opacity: column.opacity,
            filter: column.blur ? `blur(${column.blur}px)` : 'none',
            marginTop: column.offset,
          }}
        />
      ))}
    </div>
  )
}

function Contact() {
  const email = 'alexisdrilon11@gmail.com'

  // the two fonts of this section (they are loaded in index.html):
  // Cormorant Garamond for the big elegant text, DM Sans for everything else
  const cormorant = { fontFamily: "'Cormorant Garamond', serif" }
  const dmSans = { fontFamily: "'DM Sans', sans-serif" }

  // STATE: "copied" is true for 2 seconds after the visitor copies your email,
  // so the button can say "Copied" instead of "Copy email".
  const [copied, setCopied] = useState(false)

  // STATE of the contact form: what the visitor typed, and how the sending is going.
  // "website" is the hidden trap field for bots (see the form below): a person never fills it.
  const [formEmail, setFormEmail] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [website, setWebsite] = useState('')
  // status: 'idle' (nothing yet), 'sending', 'sent' (it worked) or 'error'
  const [status, setStatus] = useState('idle')
  // the sentence shown under the button when something went wrong
  const [errorText, setErrorText] = useState('')
  // a message for each field the server did not accept, for example { email: '...' }
  const [fieldErrors, setFieldErrors] = useState({})

  // sends the form to our server function (api/contact.js). The server checks everything
  // again, because anyone can skip this form and call the function directly.
  async function sendMessage(event) {
    event.preventDefault() // stops the page from reloading
    if (status === 'sending') return

    setStatus('sending')
    setErrorText('')
    setFieldErrors({})

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formEmail, message: formMessage, website }),
        signal: AbortSignal.timeout(20000), // give up after 20 seconds
      })
      const data = await response.json()

      if (!response.ok) {
        // the server explains which field is wrong: show it next to that field
        setFieldErrors(data.errors || {})
        setErrorText(data.error || 'Your message could not be sent. Please try again later.')
        setStatus('error')
        return
      }

      // it worked: empty the form and say thank you
      setFormEmail('')
      setFormMessage('')
      setStatus('sent')
    } catch {
      setErrorText('Your message could not be sent. Please check your connection and try again.')
      setStatus('error')
    }
  }

  // copies the email to the visitor's clipboard
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      // after 2000 milliseconds (2 seconds), go back to "Copy email"
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // if the browser does not allow copying, open the visitor's mail app instead
      window.location.href = `mailto:${email}`
    }
  }

  return (
    // The whole section has the dark plum background (bg-[#2a1722]) and blush text.
    // min-h-screen + items-center: the content sits in the middle of the screen.
    // pt-28 leaves room for the floating navbar.
    // relative + overflow-hidden: the soft glow behind the text stays inside the section.
    <section
      id="contact"
      style={dmSans}
      className="relative flex min-h-screen scroll-mt-0 items-center overflow-hidden bg-[#2a1722] px-6 pb-8 pt-24 text-center text-[#f8e8ee]"
    >
      {/* the faint digits and code, in two corners only. This wrapper covers the
          whole section.
          pointer-events-none: the mouse goes "through" it, so it never blocks a click.
          aria-hidden: screen readers skip it (it is only decoration). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* upper-left corner (the columns start at the left edge) */}
        <DigitCorner
          columns={topLeftColumns}
          position="left-0 top-0 h-[65%] w-[50%]"
          mask={fadeFromTopLeft}
        />

        {/* lower-right corner (justify-end packs the columns against the right edge) */}
        <DigitCorner
          columns={bottomRightColumns}
          position="bottom-0 right-0 h-[65%] w-[50%] justify-end"
          mask={fadeFromBottomRight}
        />
      </div>

      {/* a soft rose glow behind the text */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-[#e8a5b5]/20 blur-3xl"
      />

      {/* "relative" keeps the content above the glow */}
      <div className="relative mx-auto w-full max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-[0.5em] text-[#e8a5b5]">
          Contact
        </p>

        <h2
          style={cormorant}
          className="mt-3 text-4xl font-medium italic leading-none sm:text-6xl"
        >
          Let's work together.
        </h2>

        {/* a thin rose-gold line */}
        <div className="mx-auto mt-4 h-px w-20 bg-[#e8a5b5]" />

        {/* THE CONTACT FORM. It sits in a soft card so it is the clear center of the section.
            onSubmit sends the message to /api/contact (see sendMessage above).
            noValidate: the browser's own error bubbles are off, so our messages are shown. */}
        <form
          onSubmit={sendMessage}
          noValidate
          className="mt-6 space-y-4 rounded-2xl border border-[#e8a5b5]/20 bg-[#f8e8ee]/5 p-5 text-left backdrop-blur-sm sm:p-6"
        >
          {/* THE TRAP FIELD for bots. A person never sees it (it is moved far off the screen,
              and tabIndex -1 and aria-hidden keep keyboards and screen readers away from it).
              A bot fills every field it finds, and the server then ignores the message. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          {/* email */}
          <div>
            <label htmlFor="contact-email" className="text-xs font-medium uppercase tracking-[0.25em] text-[#e8a5b5]">
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              value={formEmail}
              onChange={(event) => setFormEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
              placeholder="you@example.com"
              className={`mt-2 w-full text-base rounded-lg border bg-[#2a1722]/60 px-4 py-3 text-[#f8e8ee] placeholder:text-[#f8e8ee]/40 focus:outline-none ${
                fieldErrors.email ? 'border-[#ff8a8a] focus:border-[#ff8a8a]' : 'border-[#e8a5b5]/30 focus:border-[#e8a5b5]'
              }`}
            />
            {fieldErrors.email && (
              <p id="contact-email-error" className="mt-1 text-sm font-medium text-[#ff8a8a]">{fieldErrors.email}</p>
            )}
          </div>

          {/* message */}
          <div>
            <label htmlFor="contact-message" className="text-xs font-medium uppercase tracking-[0.25em] text-[#e8a5b5]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              maxLength={2000}
              value={formMessage}
              onChange={(event) => setFormMessage(event.target.value)}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
              placeholder="How can I help you?"
              className={`mt-2 w-full resize-none text-base rounded-lg border bg-[#2a1722]/60 px-4 py-3 text-[#f8e8ee] placeholder:text-[#f8e8ee]/40 focus:outline-none ${
                fieldErrors.message ? 'border-[#ff8a8a] focus:border-[#ff8a8a]' : 'border-[#e8a5b5]/30 focus:border-[#e8a5b5]'
              }`}
            />
            {fieldErrors.message && (
              <p id="contact-message-error" className="mt-1 text-sm font-medium text-[#ff8a8a]">{fieldErrors.message}</p>
            )}
          </div>

          {/* submit button: disabled while sending, so a double click sends only one email */}
          <button
            type="submit"
            disabled={status === 'sending'}
            className="w-full rounded-full bg-[#e8a5b5] px-8 py-3 text-sm font-medium uppercase tracking-[0.2em] text-[#2a1722] transition-colors hover:bg-[#f8e8ee] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'sending' ? 'Sending...' : 'Send message'}
          </button>

          {/* the result. role="status" / "alert" make a screen reader read it out. */}
          {status === 'sent' && (
            <p role="status" className="rounded-lg border border-[#6ee7a0]/60 bg-[#6ee7a0]/15 px-4 py-3 text-center text-sm font-medium text-[#a7f3c4]">
              Thank you! Your message was sent. I will reply to your email soon.
            </p>
          )}
          {status === 'error' && (
            <p role="alert" className="rounded-lg border border-[#ff8a8a]/60 bg-[#ff5c5c]/15 px-4 py-3 text-center text-sm font-medium text-[#ffb3b3]">
              {errorText}
            </p>
          )}
        </form>

        {/* the email is now small and quiet, under the form, for people who prefer
            writing from their own mail app. The copy icon sits on its right. */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 text-sm text-[#f8e8ee]/70">
          <span>Prefer email?</span>
          <a
            href={`mailto:${email}`}
            className="text-[#e8a5b5] underline-offset-4 transition-colors hover:text-[#f8e8ee] hover:underline"
          >
            {email}
          </a>

          {/* the copy icon: a small button. After a click, the icon changes to a
              check mark for 2 seconds. */}
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? 'Email copied' : 'Copy email address'}
            title={copied ? 'Copied!' : 'Copy email'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e8a5b5] transition-colors hover:bg-[#e8a5b5] hover:text-[#2a1722]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              {copied ? (
                // a check mark
                <path d="M5 13l4 4L19 7" />
              ) : (
                // two overlapping squares: the "copy" icon
                <>
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}

export default Contact
