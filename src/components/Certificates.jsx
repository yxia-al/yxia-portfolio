import { useState, useEffect, useRef } from 'react'
import cert1 from '../assets/images/Cert1.webp'
import cert2 from '../assets/images/Cert2.webp'
import cert3 from '../assets/images/Cert3.webp'
import cert4 from '../assets/images/Cert4.webp'
import cert5 from '../assets/images/Cert5.webp'
import cert6 from '../assets/images/Cert6.webp'

// your achievements: the title of the certificate, an optional detail line,
// and the image that shows when you click the card.
// This list is OUTSIDE the component, so it is not rebuilt every time the page redraws.
const achievements = [
  {
    title: '2nd Place - DATAxYOUTH Innovation Challenge',
    detail: 'Maki Fiesta 2.0 Speed Data-ing Hackathon, UP Diliman, Quezon City',
    image: cert1,
  },
  { title: 'Basic Web Development Workshop', detail: 'Zuitt Coding Bootcamp', image: cert2 },
  { title: 'Planning a Microsoft Azure Solution', detail: 'LinkedIn', image: cert3 },
  { title: 'UX Design: 4 Ideation', detail: 'LinkedIn', image: cert4 },
  { title: 'UX Foundations: Multidevice Design', detail: 'LinkedIn', image: cert5 },
  { title: 'Understanding Data Science', detail: 'DataCamp', image: cert6 },
]

function Certificates() {
  // STATE: "openIndex" is the number of the certificate that is open (0 = the first one).
  // null means "none": nothing is open, so no image is shown.
  // Clicking a card calls setOpenIndex(number), and closing calls setOpenIndex(null).
  const [openIndex, setOpenIndex] = useState(null)

  // go to the previous / next certificate. The "%" wraps around, so after the last
  // one it goes back to the first one.
  function showPrevious() {
    setOpenIndex((current) => (current - 1 + achievements.length) % achievements.length)
  }
  function showNext() {
    setOpenIndex((current) => (current + 1) % achievements.length)
  }

  // the close button: when a certificate opens, the keyboard focus moves here
  const closeButtonRef = useRef(null)

  // while a certificate is open:
  // - Esc closes it and the left / right arrow keys switch certificates (KEYBOARD)
  // - the page behind it cannot scroll
  // - the keyboard focus moves into the viewer, and goes back to the card when it closes
  // useEffect runs this code when openIndex changes.
  const isOpen = openIndex !== null
  useEffect(() => {
    if (!isOpen) return // nothing is open, so there is nothing to do

    const cardThatWasFocused = document.activeElement
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKey(event) {
      if (event.key === 'Escape') setOpenIndex(null)
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }
    window.addEventListener('keydown', handleKey)

    // cleanup: runs when the certificate is closed
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
      cardThatWasFocused?.focus()
    }
  }, [isOpen])

  return (
    // same section layout as the others: scroll-mt-20 keeps the navbar off the title
    <section id="certificates" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Certificates
        </h2>

        {/* ONE column of cards, top to bottom, using the full width of the page.
            Click a card to open its certificate. */}
        <ul className="mt-12 space-y-4">
          {achievements.map((item, index) => (
            <li key={item.title}>
              {/* "group" lets the parts inside the card react when the card is hovered
                  (group-hover). Clicking the card opens its certificate. */}
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                className="group flex w-full items-stretch overflow-hidden rounded-xl bg-white text-left shadow-md shadow-rose/20 transition-transform duration-300 hover:translate-x-1"
              >
                {/* the strip on the left: soft pink, and dark pink while the card is hovered */}
                <span className="w-2 shrink-0 bg-rose transition-colors group-hover:bg-rose-dark" />

                {/* the title and the source sit on ONE line (flex-wrap: the source only
                    goes to a second line when there is not enough room), so the card is
                    short. py-3 is a smaller top and bottom space than before. */}
                <span className="flex flex-1 flex-wrap items-baseline gap-x-3 px-5 py-3">
                  <span className="text-base font-semibold">{item.title}</span>
                  {item.detail && (
                    <span className="text-sm font-medium text-ink/80">{item.detail}</span>
                  )}
                </span>

                {/* the hint at the right end of the card: hidden until the card is
                    hovered, so people know they can click it */}
                <span className="hidden items-center pr-6 text-sm font-semibold text-rose-deep opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
                  View certificate →
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* the lightbox: it only exists while a certificate is open (openIndex is not null).
            It is "fixed" to the screen, so it covers the whole page, on top of everything
            (z-50), with a dark background. Clicking the dark background closes it. */}
        {openIndex !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={achievements[openIndex].title}
            onClick={() => setOpenIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
          >
            {/* stopPropagation: a click on the certificate itself should NOT close it */}
            <div
              onClick={(event) => event.stopPropagation()}
              className="flex max-h-full flex-col items-center gap-4"
            >
              <img
                src={achievements[openIndex].image}
                alt={`Certificate: ${achievements[openIndex].title}`}
                className="max-h-[75vh] max-w-full rounded-2xl border-4 border-white bg-white object-contain shadow-2xl sm:max-w-4xl"
              />

              {/* the caption under the certificate */}
              <div className="text-center text-white">
                <p className="text-lg font-semibold">{achievements[openIndex].title}</p>
                {achievements[openIndex].detail && (
                  <p className="text-sm">{achievements[openIndex].detail}</p>
                )}
              </div>
            </div>

            {/* close button (top right) */}
            <button
              type="button"
              ref={closeButtonRef}
              onClick={(event) => {
                event.stopPropagation()
                setOpenIndex(null)
              }}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl font-bold shadow-lg transition-colors hover:bg-rose hover:text-white"
            >
              ✕
            </button>

            {/* previous / next buttons (left and right of the screen) */}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                showPrevious()
              }}
              aria-label="Previous certificate"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl font-bold shadow-lg transition-colors hover:bg-rose hover:text-white sm:left-6"
            >
              ←
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                showNext()
              }}
              aria-label="Next certificate"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl font-bold shadow-lg transition-colors hover:bg-rose hover:text-white sm:right-6"
            >
              →
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default Certificates
