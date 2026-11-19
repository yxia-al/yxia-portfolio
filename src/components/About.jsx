function About() {
  return (
    // same layout as the other sections: scroll-mt-20 keeps the navbar off the title,
    // py-14 = 56px of space above and below
    <section id="about" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          About Me
        </h2>

        {/* only paragraphs, in one column. space-y-5 adds the space between them. */}
        <div className="mt-12 space-y-5 text-lg leading-relaxed">
          <p>
            I'm a web developer focused on building applications that solve real
            problems and are easy to use. My interest in web development began when I
            started building web projects, and I design each one around what its users
            need.
          </p>
          <p>
            On my team projects, DriveWise and Each-R, I was primarily the frontend
            developer, building the React interface, and I also handled part of the
            backend. I contributed to feature planning and tested each workflow to make
            sure it ran correctly from start to finish.
          </p>
          <p>I'm available for freelance and project-based work.</p>
        </div>
      </div>
    </section>
  )
}

export default About
