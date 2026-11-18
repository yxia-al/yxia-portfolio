function Education() {
  // education: replace with your real school info
  const education = [
    {
      school: 'Your University Name',
      degree: 'Bachelor of Science in Information Technology',
      years: '2022 - Present',
    },
    {
      school: 'Your Senior High School',
      degree: 'STEM Strand',
      years: '2020 - 2022',
    },
  ]

  // achievements: certificates, awards, hackathons, etc.
  const achievements = [
    "Dean's Lister, 2023",
    'Responsive Web Design Certificate (freeCodeCamp)',
    'Joined a school hackathon and built a working prototype in 24 hours',
  ]

  return (
    <section id="education" className="min-h-screen scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Education &amp; Achievements
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {/* ---------- Education ---------- */}
          <div className="rounded-3xl bg-white/60 p-8 shadow-xl shadow-rose/20">
            <h3 className="mb-6 font-mono text-sm font-medium text-rose-dark">
              &lt;/&gt; Education
            </h3>

            <div className="space-y-6">
              {education.map((item) => (
                <div key={item.school} className="border-l-4 border-rose pl-4">
                  <p className="text-sm text-ink/60">{item.years}</p>
                  <p className="text-lg font-semibold">{item.school}</p>
                  <p className="text-ink/80">{item.degree}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ---------- Achievements ---------- */}
          <div className="rounded-3xl bg-white/60 p-8 shadow-xl shadow-rose/20">
            <h3 className="mb-6 font-mono text-sm font-medium text-rose-dark">
              &lt;/&gt; Achievements
            </h3>

            <ul className="space-y-4">
              {achievements.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="text-rose-dark">★</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Education
