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
                  <h3 className="font-display text-2xl font-bold leading-snug">
                    {item.school}
                  </h3>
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
      </div>
    </section>
  )
}

export default Education
