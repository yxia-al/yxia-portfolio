import { useState, useEffect } from 'react'
import logo from '../assets/images/logo.png'

// the text links in the middle of the navbar
const links = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
  { href: '#contact', label: 'Contact' },
]

function Navbar() {
  // true when the user has scrolled down, false when at the very top
  const [scrolled, setScrolled] = useState(false)
  // the link of the section we are currently in, like '#projects'
  const [active, setActive] = useState('')

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 0)

      // go through the sections from top to bottom. The last one whose
      // top has reached the navbar area is the section we are in.
      let current = ''
      for (const link of links) {
        const section = document.querySelector(link.href)
        if (section && section.getBoundingClientRect().top <= 120) {
          current = link.href
        }
      }
      setActive(current)
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // check once when the page loads

    // stop listening when the navbar is removed
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    // outer part: sticks to the top of the screen, a little space around it
    <nav className="fixed inset-x-0 top-4 z-10 px-4">
      {/* inner part: the floating pill-shaped bar.
          w-fit = only as wide as its content, so the gaps stay small and equal.
          Order: logo | links | resume icon */}
      <div
        className={`mx-auto flex h-16 w-fit max-w-full items-center gap-8 rounded-full bg-linear-to-br from-blush-deep via-rose/70 to-lavender pl-6 pr-3 backdrop-blur-md transition-all duration-300 ${
          scrolled
            ? 'shadow-xl shadow-rose/40'
            : 'shadow-lg shadow-rose/20'
        }`}
      >
        {/* LEFT: logo */}
        <a href="#hero">
          <img src={logo} alt="AlexisYvone" className="h-12" />
        </a>

        {/* CENTER: text links */}
        <ul className="flex gap-1 text-sm font-medium sm:text-base">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className={`block rounded-full px-3 py-2 transition-colors sm:px-4 ${
                  active === href
                    ? 'bg-rose-dark text-white'
                    : 'hover:bg-white/40 hover:text-rose-dark'
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* RIGHT: download resume icon (an arrow pointing down onto a line).
            The file is public/Drilon_Resume.pdf. "download" makes the browser
            save the file instead of opening it. */}
        <a
          href="/Drilon_Resume.pdf"
          download
          aria-label="Download Alexis' Resume"
          className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-ink/80"
        >
          {/* the hover message: hidden (opacity-0) until you hover the icon.
              "group" on the link + "group-hover" here make that work.
              Placement: on big screens (lg and up) there is room on the RIGHT side of the
              icon, so it goes there. On smaller screens there is no room on the right,
              so it goes BELOW the icon instead.
              Look: a pink speech bubble. It is solid pink, and on hover the WHOLE bubble
              fades to 70% (opacity-70), so it is a little see-through.
              The tail is a small square turned 45 degrees (rotate-45) that points at the
              icon: up when the bubble is below, left when the bubble is on the right. */}
          <span className="pointer-events-none absolute right-0 top-full mt-4 whitespace-nowrap rounded-2xl bg-rose-dark px-3 py-1.5 text-xs font-normal text-white opacity-0 transition-opacity group-hover:opacity-70 lg:left-full lg:right-auto lg:top-1/2 lg:ml-4 lg:mt-0 lg:-translate-y-1/2">
            {/* the bubble's tail */}
            <span className="absolute -top-1 right-4 h-2.5 w-2.5 rotate-45 rounded-sm bg-rose-dark lg:-left-1 lg:right-auto lg:top-1/2 lg:-translate-y-1/2" />
            Download Alexis' Resume
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M12 3v12" />
            <path d="M7 10l5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
        </a>
      </div>
    </nav>
  )
}

export default Navbar
