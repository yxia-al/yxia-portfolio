function About() {
  // the two "What I do" rows: change the text to your own.
  // "icon" is the shape of the little drawing (an SVG path)
  const whatIDo = [
    {
      title: 'Design & Prototyping',
      text: 'Creating user interfaces and prototypes that look good and feel easy to use.',
      icon: 'M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125',
    },
    {
      title: 'Web Development',
      text: 'Building responsive, user-friendly websites that turn ideas into working products.',
      icon: 'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5',
    },
  ]

  // the small pills under "Beyond the code"
  const interests = ['Dance', 'Cooking', 'K-Dramas', 'Gaming', 'Roblox UGC']

  return (
    // scroll-mt-0: the section starts at the very top of the screen when you click "About".
    // items-center: the whole content block (title + columns) sits in the middle, so the
    // space above it equals the space below it.
    // pt-28 (112px) = the floating navbar (80px) + a 32px margin.
    // pb-8 (32px) = the same 32px margin at the bottom. That makes both margins equal.
    <section
      id="about"
      className="flex min-h-screen scroll-mt-0 items-center px-6 pb-8 pt-28"
    >
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          About
        </h2>

        {/* two columns of equal width. items-start: both columns begin at the same
            top line, right under the About title (no floating gap). */}
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          {/* ---------- LEFT: headline + paragraphs ----------
              Text sizes go from biggest to smallest, so the eye reads in order:
              About title (48px) > headline (30px) > subheadings (20px) > body text (18px) */}
          <div>
            <h3 className="font-display text-2xl font-bold leading-tight text-rose-dark lg:text-3xl">
              Turning ideas into working, well-designed websites.
            </h3>

            <div className="mt-6 space-y-4 text-base leading-relaxed lg:text-lg">
              <p>
                I'm an aspiring web developer passionate about creating
                meaningful digital experiences through both design and
                development.
              </p>
              <p>
                Through academic and capstone projects, I've gained hands-on
                experience turning ideas into functional web applications,
                collaborating with a team, and bringing designs to life. I enjoy
                working across the creative and technical sides of development,
                from designing user interfaces and creating prototypes to
                building responsive, user-friendly websites.
              </p>
            </div>
          </div>

          {/* ---------- RIGHT: two groups, each = a title card + details below ---------- */}
          <div className="space-y-8">
            {/* group 1: What I Do */}
            <div>
              {/* the title card: a white rectangle with soft corners (rounded-xl).
                  The thin dark pink strip on its left side is the first span.
                  overflow-hidden keeps the strip inside the rounded corners. */}
              <h3 className="flex w-fit items-stretch overflow-hidden rounded-xl bg-white font-display text-xl font-semibold">
                <span className="w-2 bg-rose-dark" />
                <span className="px-5 py-2.5">What I Do</span>
              </h3>

              {/* the details sit right below the title card */}
              <div className="mt-5 space-y-5">
                {whatIDo.map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-7 w-7 shrink-0 text-rose-dark"
                    >
                      <path d={item.icon} />
                    </svg>

                    <div>
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="mt-1">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* group 2: Beyond the Code */}
            <div>
              <h3 className="flex w-fit items-stretch overflow-hidden rounded-xl bg-white font-display text-xl font-semibold">
                <span className="w-2 bg-rose-dark" />
                <span className="px-5 py-2.5">Beyond the Code</span>
              </h3>

              {/* pills: pale pink with a pink border. They get bigger text and turn
                  dark pink when you hover over them. */}
              <div className="mt-5 flex flex-wrap gap-3">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="cursor-default rounded-full border-2 border-rose bg-blush-deep px-5 py-2 text-lg font-medium transition-colors hover:border-rose-dark hover:bg-rose-dark hover:text-white"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
