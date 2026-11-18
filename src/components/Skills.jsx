function Skills() {
  // your skills, in the order of your resume: the name and the logo file
  // (the logo files are in the public/icons folder)
  const skills = [
    { name: 'HTML', icon: '/icons/html5.svg' },
    { name: 'CSS', icon: '/icons/css3.svg' },
    { name: 'JavaScript', icon: '/icons/javascript.svg' },
    { name: 'React', icon: '/icons/react.svg' },
    { name: 'Tailwind CSS', icon: '/icons/tailwindcss.svg' },
    { name: 'PostgreSQL', icon: '/icons/postgresql.svg' },
    { name: 'Supabase', icon: '/icons/supabase.svg' },
    { name: 'Git', icon: '/icons/git.svg' },
    { name: 'GitHub', icon: '/icons/github.svg' },
    { name: 'Visual Studio Code', icon: '/icons/vscode.svg' },
    { name: 'Figma', icon: '/icons/figma.svg' },
    { name: 'Canva', icon: '/icons/canva.svg' },
  ]

  return (
    // The section is only as tall as its content (no full-screen height), so there is
    // no big empty space. scroll-mt-20 keeps the floating navbar (80px tall) from
    // covering the title. py-14 = 56px of space above and below.
    <section id="skills" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Skills
        </h2>

        {/* all the skills together, centered, wrapping onto new rows when needed */}
        <div className="mt-14 flex flex-wrap justify-center gap-x-10 gap-y-10">
          {skills.map((skill) => (
            // "group" lets the circle react when you hover anywhere on the skill
            <div
              key={skill.name}
              className="group flex w-28 flex-col items-center gap-4"
            >
              {/* the hexagon badge: a solid pale pink box cut into a hexagon with
                  "clipPath" (the six points of the shape are listed in "polygon").
                  On hover it lifts up a little and turns a deeper pink. */}
              <div
                style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
                className="flex h-24 w-[5.2rem] items-center justify-center bg-blush-deep transition-all duration-300 group-hover:-translate-y-2 group-hover:bg-rose"
              >
                <img src={skill.icon} alt="" className="h-10 w-10" />
              </div>

              <span className="text-center font-medium leading-tight">{skill.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Skills
