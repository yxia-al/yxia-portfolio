function Contact() {
  return (
    <section id="contact" className="min-h-screen scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Contact
        </h2>

        <div className="mx-auto mt-12 max-w-2xl rounded-3xl bg-white/60 p-10 text-center shadow-xl shadow-rose/20">
          <p className="text-2xl font-semibold">Let's build something together!</p>
          <p className="mt-4 text-lg text-ink/80">
            I'm open to internships, collaborations, and friendly chats about
            web development. Send me a message and I'll get back to you soon.
          </p>

          {/* big button that opens the visitor's email app: replace the email */}
          <a
            href="mailto:your.email@example.com"
            className="mt-8 inline-block rounded-full bg-rose-dark px-8 py-3 font-medium text-white transition-colors hover:bg-ink"
          >
            Say Hello
          </a>

          <p className="mt-6 font-mono text-sm text-ink/60">
            your.email@example.com
          </p>

          {/* social links: replace the # with your own links */}
          <div className="mt-6 flex justify-center gap-6 text-sm font-medium">
            <a href="#" target="_blank" rel="noreferrer" className="text-rose-dark hover:text-ink">
              GitHub
            </a>
            <a href="#" target="_blank" rel="noreferrer" className="text-rose-dark hover:text-ink">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Contact
