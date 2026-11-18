function Projects() {
  // your projects: replace these examples with your real ones
  const projects = [
    {
      title: 'Personal Portfolio',
      description:
        'The website you are looking at right now, built with React, Vite and Tailwind CSS.',
      tags: ['React', 'Tailwind'],
      github: '#',
      demo: '#',
    },
    {
      title: 'Todo List App',
      description:
        'A simple app to add, finish and delete tasks. My first project using React state.',
      tags: ['React', 'JavaScript'],
      github: '#',
      demo: '#',
    },
    {
      title: 'Weather Checker',
      description:
        'Type in a city and see the current weather, using a free weather API.',
      tags: ['JavaScript', 'API', 'CSS'],
      github: '#',
      demo: '#',
    },
  ]

  return (
    <section id="projects" className="min-h-screen scroll-mt-24 px-6 py-24">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Projects
        </h2>

        {/* a grid of cards: 1 column on phones, 2 on tablets, 3 on big screens */}
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.title}
              className="flex flex-col rounded-3xl bg-white/60 p-6 shadow-xl shadow-rose/20 transition-transform hover:-translate-y-1"
            >
              {/* placeholder box where a screenshot can go later */}
              <div className="mb-5 flex h-40 items-center justify-center rounded-2xl bg-linear-to-br from-rose/40 to-lavender font-mono text-rose-dark">
                &lt;/&gt;
              </div>

              <h3 className="text-xl font-semibold">{project.title}</h3>
              <p className="mt-2 flex-1 text-ink/80">{project.description}</p>

              {/* small tags */}
              <div className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-rose/20 px-3 py-1 font-mono text-xs text-rose-dark"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* links */}
              <div className="mt-5 flex gap-4 text-sm font-medium">
                <a href={project.github} className="text-rose-dark hover:text-ink">
                  GitHub
                </a>
                <a href={project.demo} className="text-rose-dark hover:text-ink">
                  Live Demo
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Projects
