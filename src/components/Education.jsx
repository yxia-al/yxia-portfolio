import { useState, useEffect } from 'react'
import cert1 from '../assets/images/Cert1.png'
import cert2 from '../assets/images/Cert2.jpg'
import cert3 from '../assets/images/Cert3.jpg'
import cert4 from '../assets/images/Cert4.jpg'
import cert5 from '../assets/images/Cert5.jpg'
import cert6 from '../assets/images/Cert6.jpg'
import nuLogo from '../assets/images/NU_logo.webp'
import uscLogo from '../assets/images/USC_logo.svg'

function Education() {
  // your education: a title, the school, and a list of extra lines (honors, etc.)
  const education = [
    {
      years: '2023 - Present',
      title:
        'Bachelor of Science in Information Technology with Specialization in Mobile and Internet Technologies (BSIT-MI)',
      school: 'National University Fairview',
      logo: nuLogo,
      notes: ["Consistent Dean's Lister, 2023 - Present"],
    },
    {
      years: '2021 - 2023',
      title: 'Science, Technology, Engineering, and Mathematics (STEM)',
      school: 'University of San Carlos (USC)',
      logo: uscLogo,
      notes: [
        'With Honors (1st Term), A.Y. 2022 - 2023',
        'With Honors (1st Term), A.Y. 2021 - 2022',
      ],
    },
  ]

  // your achievements: the title of the certificate, an optional detail line,
  // and the image that shows when you hover the title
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

  // KEYBOARD: while a certificate is open, Esc closes it and the left / right
  // arrow keys switch certificates. useEffect runs this code when openIndex changes.
  useEffect(() => {
    if (openIndex === null) return // nothing is open, so there is nothing to listen to

    function handleKey(event) {
      if (event.key === 'Escape') setOpenIndex(null)
      if (event.key === 'ArrowLeft') showPrevious()
      if (event.key === 'ArrowRight') showNext()
    }

    window.addEventListener('keydown', handleKey)
    // stop listening when the certificate is closed
    return () => window.removeEventListener('keydown', handleKey)
  }, [openIndex])

  return (
    // scroll-mt-20: when you click "Education", the page stops 80px before the section
    // (the height of the floating navbar), so the navbar does not cover the title.
    // py-14 = 56px of space above and below.
    <section id="education" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Education
        </h2>

        {/* ---------- EDUCATION ---------- */}

        {/* the most recent school is on top, the older one is below */}
        {/* sm:pl-12 lg:pl-20: the whole education block is moved (indented) to the right */}
        <div className="mt-12 space-y-10 sm:pl-12 lg:pl-20">
          {education.map((item) => (
            // the logo is on the left, the text is on the right (flex = side by side)
            <div
              key={item.title}
              className="flex items-start gap-5"
            >
              {/* the school logo: h-12 w-12 (48px) gives it a square space, and
                  object-contain fits the whole logo inside it without stretching */}
              <img
                src={item.logo}
                alt={`${item.school} logo`}
                className="h-12 w-12 shrink-0 object-contain"
              />

              <div>
                {/* the years are optional: the line only shows when there are years */}
                {item.years && (
                  <p className="text-sm font-semibold text-rose-dark">{item.years}</p>
                )}

                {/* a thin dark pink line (the left border of this box) runs from the year
                    down to the end of the course. The school name is the biggest and
                    boldest text; the course is smaller. */}
                <div className="mt-2 border-l-2 border-rose-dark pl-4">
                  <h4 className="font-display text-2xl font-bold leading-snug">
                    {item.school}
                  </h4>
                  <p className="mt-1 text-base font-medium">{item.title}</p>
                </div>

                {/* honors and other notes: pl-10 moves them further to the right
                    than the course, like a sub-list */}
                <ul className="mt-4 space-y-2 pl-10">
                  {item.notes.map((note) => (
                    <li key={note} className="flex gap-3">
                      {/* a small dot in the same dark color as the text */}
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* ---------- ACHIEVEMENTS ---------- */}
        <h3 className="mt-16 font-display text-2xl font-bold">Achievements</h3>

        {/* ONE column of cards, top to bottom, using the full width of the page.
            Click a card to open its certificate. */}
        <ul className="mt-6 space-y-4">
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
                    <span className="text-sm font-medium text-ink/60">{item.detail}</span>
                  )}
                </span>

                {/* the hint at the right end of the card: hidden until the card is
                    hovered, so people know they can click it */}
                <span className="hidden items-center pr-6 text-sm font-semibold text-rose-dark opacity-0 transition-opacity group-hover:opacity-100 sm:flex">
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

export default Education
