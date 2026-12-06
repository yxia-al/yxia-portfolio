import { useState, useEffect } from 'react'
import logo from '../assets/images/logo.png'

// the text links in the middle of the navbar
const links = [
  { href: '#about', label: 'About' },
  { href: '#projects', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
  { href: '#certificates', label: 'Certificates', short: 'Certs' },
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
        className={`mx-auto flex h-16 w-fit max-w-full items-center gap-2 rounded-full border border-[#e8a5b5]/25 bg-[#2a1722] pl-3 pr-3 text-[#f8e8ee] sm:gap-4 sm:pl-6 sm:pr-4 lg:gap-20 lg:pl-9 transition-all duration-300 ${
          scrolled
            ? 'shadow-xl shadow-black/40'
            : 'shadow-lg shadow-black/25'
        }`}
      >
        {/* LEFT: logo */}
        {/* the logo is hidden on phones (hidden sm:block): five links need all the room */}
        <a href="#hero" className="hidden shrink-0 sm:block">
          <img src={logo} alt="AlexisYvone" className="h-12" />
        </a>

        {/* CENTER: text links */}
        <ul className="flex gap-1 text-xs font-medium max-[340px]:gap-0 max-[340px]:text-[11px] sm:gap-1 sm:text-sm lg:text-base">
          {links.map(({ href, label, short }) => (
            <li key={href}>
              <a
                href={href}
                className={`block rounded-full px-1.5 py-3 transition-colors max-[380px]:px-1 sm:px-3 lg:px-4 ${
                  active === href
                    ? 'bg-[#e8a5b5] text-[#2a1722]'
                    : 'hover:bg-white/10 hover:text-[#e8a5b5]'
                }`}
              >
                {/* below lg a long label shows its short version (Certs): there is no room for it */}
                {short ? (
                  <>
                    <span className="lg:hidden">{short}</span>
                    <span className="hidden lg:inline">{label}</span>
                  </>
                ) : (
                  label
                )}
              </a>
            </li>
          ))}
        </ul>

        {/* RIGHT: message icon. It takes the visitor to the Contact section. */}
        <a
          href="#contact"
          aria-label="Contact Alexis"
          className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8a5b5] text-[#2a1722] transition-colors hover:bg-[#f8e8ee]"
        >
          {/* the hover message: hidden (opacity-0) until you hover the icon.
              "group" on the link + "group-hover" here make that work.
              Placement: on big screens (lg and up) there is room on the RIGHT side of the
              icon, so it goes there. On smaller screens there is no room on the right,
              so it goes BELOW the icon instead.
              Look: a pink speech bubble. It fades in to full opacity on hover (not 70%,
              because see-through made the dark text too faint to read).
              The tail is a small square turned 45 degrees (rotate-45) that points at the
              icon: up when the bubble is below, left when the bubble is on the right. */}
          <span className="pointer-events-none absolute right-0 top-full mt-4 whitespace-nowrap rounded-2xl bg-[#e8a5b5] px-3 py-1.5 text-xs font-normal text-[#2a1722] opacity-0 transition-opacity group-hover:opacity-100 lg:left-full lg:right-auto lg:top-1/2 lg:ml-4 lg:mt-0 lg:-translate-y-1/2">
            {/* the bubble's tail */}
            <span className="absolute -top-1 right-4 h-2.5 w-2.5 rotate-45 rounded-sm bg-[#e8a5b5] lg:-left-1 lg:right-auto lg:top-1/2 lg:-translate-y-1/2" />
            Contact Alexis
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
            {/* a speech bubble: the "message" icon */}
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        </a>
      </div>
    </nav>
  )
}

export default Navbar
