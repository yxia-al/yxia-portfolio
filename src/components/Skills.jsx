function Skills() {
  // each group has a title and a list of skills: edit them freely
  const skillGroups = [
    {
      title: 'Languages',
      skills: ['HTML', 'CSS', 'JavaScript'],
    },
    {
      title: 'Frameworks & Libraries',
      skills: ['React', 'Tailwind CSS'],
    },
    {
      title: 'Tools',
      skills: ['Git', 'GitHub', 'VS Code', 'Vite', 'Figma'],
    },
    {
      title: 'Currently Learning',
      skills: ['Node.js', 'TypeScript'],
    },
  ]

  return (
    <section id="skills" className="min-h-screen scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Skills
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.title}
              className="rounded-3xl bg-white/60 p-8 shadow-xl shadow-rose/20"
            >
              <h3 className="mb-4 font-mono text-sm font-medium text-rose-dark">
                &lt;/&gt; {group.title}
              </h3>

              <div className="flex flex-wrap gap-3">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-rose/20 px-4 py-2 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
