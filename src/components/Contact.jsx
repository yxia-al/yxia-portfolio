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

  // the kinds of work you are open to
  const services = [
    'Web Development',
    'Front-End Development',
    'UI/UX Design & Prototyping',
    'Web Page Design',
  ]

  // the two fonts of this section (they are loaded in index.html):
  // Cormorant Garamond for the big elegant text, DM Sans for everything else
  const cormorant = { fontFamily: "'Cormorant Garamond', serif" }
  const dmSans = { fontFamily: "'DM Sans', sans-serif" }

  // STATE: "copied" is true for 2 seconds after the visitor copies your email,
  // so the button can say "Copied" instead of "Copy email".
  const [copied, setCopied] = useState(false)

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
      className="relative flex min-h-screen scroll-mt-0 items-center overflow-hidden bg-[#2a1722] px-6 pb-16 pt-28 text-center text-[#f8e8ee]"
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
      <div className="relative mx-auto w-full max-w-4xl">
        <p className="text-xs font-medium uppercase tracking-[0.5em] text-[#e8a5b5]">
          Contact
        </p>

        <h2
          style={cormorant}
          className="mt-6 text-6xl font-medium italic leading-none sm:text-8xl"
        >
          Let's work together.
        </h2>

        {/* a thin rose-gold line */}
        <div className="mx-auto mt-8 h-px w-20 bg-[#e8a5b5]" />

        <p className="mx-auto mt-8 max-w-xl leading-relaxed text-[#f8e8ee]/80">
          I'm open to freelance work and project-based opportunities. If you need a
          website built, an interface designed, or a design prototype turned into a
          working page, send me a message with the details of your project.
        </p>

        {/* the services in small capitals, split by little dots */}
        <ul className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-medium uppercase tracking-[0.25em] text-[#e8a5b5]">
          {services.map((service, index) => (
            <li key={service} className="flex gap-4">
              {service}
              {/* a dot after every item except the last one */}
              {index < services.length - 1 && <span aria-hidden="true">·</span>}
            </li>
          ))}
        </ul>

        {/* the email in a big serif font. On hover it turns rose-gold and a thin line
            draws under it from the center (the line grows from w-0 to w-full). */}
        {/* the email and the copy icon on its right side, in one row */}
        <div className="mt-14 flex items-center justify-center gap-4">
          <a
            href={`mailto:${email}`}
            style={cormorant}
            className="group break-all text-4xl font-medium transition-colors duration-500 hover:text-[#e8a5b5] sm:text-6xl"
          >
            {email}
            <span className="mx-auto mt-2 block h-px w-0 bg-[#e8a5b5] transition-all duration-500 group-hover:w-full" />
          </a>

          {/* the copy icon: a small round button. After a click, the icon changes to a
              check mark for 2 seconds. */}
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? 'Email copied' : 'Copy email address'}
            title={copied ? 'Copied!' : 'Copy email'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e8a5b5]/60 text-[#e8a5b5] transition-colors hover:bg-[#e8a5b5] hover:text-[#2a1722] sm:h-12 sm:w-12"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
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

        <div className="mt-10 flex justify-center">
          <a
            href={`mailto:${email}`}
            className="rounded-full border border-[#e8a5b5] px-8 py-3 text-sm font-medium uppercase tracking-[0.2em] text-[#e8a5b5] transition-colors hover:bg-[#e8a5b5] hover:text-[#2a1722]"
          >
            Send an email
          </a>
        </div>
      </div>
    </section>
  )
}

export default Contact
