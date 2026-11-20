// the two small icons shown before the highlighted words. Each one is a simple outline
// drawing (SVG) made of lines: "stroke=currentColor" makes the lines use the text color.
const icons = {
  // a globe: a circle, a line across the middle, and a curved "oval" for the meridians
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </>
  ),
  // a browser window: a rounded rectangle with a bar along the top
  browser: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" />
    </>
  ),
}

// a few key words get a soft pink "highlighter" behind them, like a marker pen.
// bg-rose/30 = pink at 30% opacity, so the dark text on top stays easy to read.
// "icon" is the name of one of the icons above. aria-hidden: screen readers skip the
// icon, it is only decoration.
function Highlight({ icon, children }) {
  return (
    <span className="rounded bg-rose/30 px-1.5 py-0.5 font-semibold">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mr-1.5 inline-block h-4 w-4 -translate-y-px text-rose-deep"
      >
        {icons[icon]}
      </svg>
      {children}
    </span>
  )
}

function About() {
  return (
    // same layout as the other sections: scroll-mt-20 keeps the navbar off the title,
    // py-14 = 56px of space above and below
    <section id="about" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          About Me
        </h2>

        {/* only paragraphs, in one column, inside a faint card.
            border-l-4 = the pink line on the left (kept). bg-white/40 = white at 40%
            opacity, so the card is very soft and see-through. shadow-rose/10 = a barely
            visible pink shadow. space-y-5 adds the space between the paragraphs. */}
        <div className="mt-12 space-y-5 rounded-2xl border-l-4 border-rose bg-white/40 p-6 text-lg leading-relaxed shadow-md shadow-rose/10 sm:p-8">
          <p>
            I'm a <Highlight icon="globe">web developer</Highlight> focused on building applications
            that solve real problems and are easy to use. My interest in web development
            began when I started building web projects, and I design each one around what
            its users need.
          </p>
          <p>
            On my team projects, DriveWise and Each-R, I was primarily the{' '}
            <Highlight icon="browser">frontend developer</Highlight>, building the React interface, and
            I also handled part of the backend. I contributed to feature planning and
            tested each workflow to make sure it ran correctly from start to finish.
          </p>
        </div>
      </div>
    </section>
  )
}

export default About
