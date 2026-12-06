import alexis from '../assets/images/self.jpg'

function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden px-6 pb-24 pt-16 lg:pb-0"
    >
      {/* the pink dots: a tiny circle repeated every 24px, only in this section.
          The "mask" makes the dots fade out near the bottom (solid until 80%, then
          slowly see-through), so there is a soft separator, not a hard line. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle, rgba(217, 100, 141, 0.35) 1.5px, transparent 1.5px) 0 0 / 24px 24px',
          maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
        }}
      />

      {/* two columns on big screens: photo on the left, text on the right */}
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[2fr_3fr]">
        {/* ---------- LEFT: photo ---------- */}
        {/* Your ID photo has a white background, so we frame it like a
            profile card: a pink card tilted behind it, a thick pink border,
            and two small code badges floating around. */}
        <div className="relative flex scale-75 justify-center">
          {/* pink card behind the photo, tilted */}
          <div className="absolute h-72 w-72 translate-x-3 translate-y-3 rotate-6 rounded-3xl bg-linear-to-br from-rose to-lavender shadow-xl shadow-rose/30 sm:h-96 sm:w-96" />

          {/* the photo, in a rounded frame */}
          <img
            src={alexis}
            alt="Alexis Yvone"
            className="relative h-72 w-72 rounded-3xl object-cover shadow-xl shadow-rose/30 sm:h-96 sm:w-96"
          />

          {/* floating code badges */}
          <span aria-hidden="true" className="absolute -left-2 top-[18%] animate-float rounded-xl bg-blush-deep px-3 py-2 font-mono text-lg font-bold text-rose-deep shadow-lg shadow-rose/30">
            &lt;/&gt;
          </span>
          <span
            aria-hidden="true"
            className="absolute -right-2 bottom-[18%] animate-float rounded-xl bg-blush-deep px-3 py-2 font-mono text-lg font-bold text-rose-deep shadow-lg shadow-rose/30"
            style={{ animationDelay: '2s' }}
          >
            {'{ }'}
          </span>
        </div>

        {/* ---------- RIGHT: text ---------- */}
        <div>
          {/* level 1: the greeting, the biggest text */}
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
            Hi, It's Alexis
          </h1>

          {/* level 2: the intro paragraph. "[ Web Developer ]" is an off-white pill
              (#fffaf3: white with just a hint of cream) with dark pink code-style text,
              so the eye lands on your role first. */}
          <p className="mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
            I'm a{' '}
            {/* terminal prompt: a dark box with white text, a pink ">" at the start
                and a blinking pink "_" cursor at the end */}
            <span className="inline-flex items-center rounded-md bg-ink px-3 py-0.5 align-middle font-mono text-base font-bold text-white sm:text-lg">
              <span className="mr-2 text-rose">&gt;</span>
              Web Developer
              <span className="ml-0.5 animate-pulse text-rose">_</span>
            </span>{' '}
            passionate about creating meaningful digital experiences through
            both design and development. I enjoy turning ideas into functional,
            visually appealing websites, combining creativity, problem-solving,
            and attention to detail to create experiences that are intuitive
            and user-friendly.
          </p>

          {/* the Download Resume button. The file is public/Drilon_Resume.pdf, and
              "download" makes the browser save the file instead of opening it. */}
          <a
            href="/Drilon_Resume.pdf"
            download
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#2a1722] px-5 py-3 text-sm font-medium text-[#f8e8ee] transition-colors hover:bg-[#e8a5b5] hover:text-[#2a1722]"
          >
            {/* the same download icon as the navbar: an arrow pointing down onto a line */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M12 3v12" />
              <path d="M7 10l5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
            Download Resume
          </a>

          {/* social icons */}
          {/* p-2 makes each tap area about 44px; -m-2 cancels it so the icons stay in place */}
          <div className="mt-6 flex gap-4">
            <a
              href="https://github.com/yxia-al"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="-m-2 p-2 text-ink transition-colors hover:text-rose-dark"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/alexis-yvone-drilon-356150350/"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="-m-2 p-2 text-ink transition-colors hover:text-rose-dark"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* scroll hint: a small bouncing arrow at the bottom of the screen.
          Below lg the section has pb-24 so the hint always has its own room under the content. */}
      <a
        href="#about"
        aria-label="Scroll down"
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center px-2 text-sm text-ink/80 transition-colors hover:text-rose-dark"
      >
        Scroll
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-1 h-6 w-6 animate-bounce"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </a>
    </section>
  )
}

export default Hero
