import { useState } from 'react'
import drivewiseImage from '../assets/images/drivewise.webp'
import eachr1 from '../assets/images/eachr1.webp'
import eachr2 from '../assets/images/eachr2.webp'
import eachr3 from '../assets/images/eachr3.webp'

// the icon file for each technology (the files are in the public/icons folder)
const techIcons = {
  JavaScript: '/icons/javascript.svg',
  React: '/icons/react.svg',
  'Tailwind CSS': '/icons/tailwindcss.svg',
  Supabase: '/icons/supabase.svg',
  Python: '/icons/python.svg',
  OpenCV: '/icons/opencv.svg',
  'Google Maps API': '/icons/googlemaps.svg',
  'Raspberry Pi': '/icons/raspberrypi.svg',
}

// A stack of screenshots: one in the middle, the others tilted behind it on each side.
// Click a side image and it swaps places with the middle one.
// This is made for exactly 3 images.
function ImageStack({ images, title }) {
  // STATE: "order" is the list of the 3 images in their places:
  // order[0] = the LEFT card, order[1] = the MIDDLE card, order[2] = the RIGHT card.
  // The first image starts in the middle.
  const [order, setOrder] = useState([images[1], images[0], images[2]])

  // swap the clicked card (position 0 or 2) with the middle card (position 1)
  function swapWithMiddle(position) {
    const newOrder = [...order] // a copy of the list
    newOrder[position] = order[1]
    newOrder[1] = order[position]
    setOrder(newOrder) // React redraws the stack
  }

  // where each place sits, like cards fanned out in a hand:
  // - translateX moves the card sideways (a negative number = to the left)
  // - translateY moves it a little lower than the middle one
  // - scale makes it smaller
  // - rotate tilts it (a negative angle = tilted to the left)
  // The order is: left, middle, right.
  const places = [
    'translate(-50%, -50%) translateX(-36%) translateY(10%) scale(0.88) rotate(-7deg)',
    'translate(-50%, -50%) scale(1) rotate(0deg)',
    'translate(-50%, -50%) translateX(36%) translateY(10%) scale(0.88) rotate(7deg)',
  ]

  return (
    // The box that holds the stack. Two fixes are here:
    // 1) "isolate" makes this box its own layer. The cards use z-index 30 and 10 to be
    //    in front of or behind each other, and without "isolate" those numbers were
    //    compared with the NAVBAR's z-index (10), so the middle card (30) appeared on
    //    top of the navbar. Now the numbers only count inside this box.
    // 2) "aspect-[2.2/1]" makes the height follow the width (the width is about 2.2
    //    times the height) instead of a fixed height. When the screen gets narrower
    //    (for example when you zoom in) the cards get smaller too, so they no longer
    //    spill out of the box and over the project info below.
    // "max-w-xl mx-auto" keeps it from getting too big when it is in a single column.
    <div className="relative isolate mx-auto aspect-[2.2/1] w-full max-w-xl">
      {/* We always draw the cards in the SAME fixed order (images.map), and only change
          WHERE each card is placed. If we drew them in the "order" list, React would move
          the cards around in the page and a moved card skips its slide animation. */}
      {images.map((src) => {
        // which place this image is in right now: 0 = left, 1 = middle, 2 = right
        const position = order.indexOf(src)
        const isMiddle = position === 1

        return (
          // OUTER box: its "transform" puts the card in its place (left, middle or right).
          // The middle one is on top (z-index 30), the side ones are behind it (10).
          <div
            key={src}
            style={{ transform: places[position], zIndex: isMiddle ? 30 : 10 }}
            className="absolute left-1/2 top-1/2 w-[56%] transition-transform duration-500"
          >
            {/* INNER button: this one lifts a little when you hover a side card
                (hover:-translate-y-2). It is separate from the outer box, so the two
                movements do not fight each other. */}
            <button
              type="button"
              onClick={() => swapWithMiddle(position)}
              aria-label={`Show ${title} screenshot`}
              className={`block w-full overflow-hidden rounded-xl border-2 border-white shadow-xl shadow-rose/40 transition duration-300 ${
                isMiddle
                  ? 'cursor-default'
                  : 'cursor-pointer brightness-75 hover:-translate-y-2 hover:brightness-90'
              }`}
            >
              {/* aspect-[16/10] + object-cover + object-left-top: every screenshot gets the
                  same card shape. The side cards are darker (brightness-75). */}
              <img
                src={src}
                alt={`${title} screenshot`}
                className="aspect-[16/10] w-full object-cover object-left-top"
              />
            </button>
          </div>
        )
      })}
    </div>
  )
}

function Projects() {
  // your projects: the image(s), title, subtitle, a short description, the tech tags and the GitHub link.
  // image: one picture. images: a list of pictures (shown as the slanted stack).
  // image: null and no images means "no photo yet", so a placeholder is shown instead.
  // the order here is the order on the page: the most recent project goes first
  const projects = [
    {
      image: drivewiseImage,
      title: 'DriveWise',
      subtitle: 'AI-Powered Eye Closure Alert and Fleet Management System',
      description:
        'A web-based platform for fleet management and driver safety, combining delivery tracking, GPS route planning, and AI-based drowsiness detection. A connected device monitors the driver and sends real-time alerts when signs of drowsiness are detected.',
      tags: [
        'React',
        'JavaScript',
        'Tailwind CSS',
        'Supabase',
        'Python',
        'OpenCV',
        'Google Maps API',
        'Raspberry Pi',
      ],
      // what YOU personally did on this team project
      role: 'My part: I planned the system features with the team, worked on and finalized the project documents including diagrams, designed the UI and UX, built the React frontend, and tested the system, checking the workflows for bugs, errors, and process flow errors.',
      github: 'https://github.com/Rowkiduyan/drivewise-system',
      // the deployed website. A project without a "demo" line shows no demo link.
      demo: 'https://drivewisesite.tech/',
    },
    {
      images: [eachr1, eachr2, eachr3],
      title: 'Each-R',
      subtitle: 'Web-Based Human Resources Information System',
      description:
        'A web-based HRIS that centralizes HR operations, from recruitment and onboarding to compliance monitoring and offboarding, replacing scattered spreadsheets and manual forms with a single system for Admin, HR Personnel, Applicant, Agency, and Employee users.',
      tags: ['JavaScript', 'React', 'Tailwind CSS', 'Supabase'],
      role: 'My part: I planned the system features, worked on the project documents including diagrams, designed the UI and UX, built the React frontend and specific user modules, handled some of the backend for those modules, and did most of the system testing, checking for bugs, errors, and process flow errors.',
      github: 'https://github.com/Rowkiduyan/Each-R',
      demo: 'https://each-r.vercel.app/',
    },
  ]

  return (
    // scroll-mt-20: when you click "Projects", the page stops 80px before the section,
    // which is exactly the height of the floating navbar, so the navbar does not cover
    // the title. py-14 = 56px of space above and below.
    <section id="projects" className="scroll-mt-20 px-6 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Projects
        </h2>

        {/* one row per project: image on the LEFT (2 parts = 40%), info on the RIGHT (3 parts = 60%) */}
        <div className="mt-12 space-y-16">
          {projects.map((project) => (
            <div
              key={project.title}
              className="grid items-center gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16"
            >
              {/* ---------- LEFT: the image, with no border or frame ----------
                  flex + items-center + justify-center: the image sits in the middle of
                  this column, level with the middle of the info on the right.
                  max-h-72 (288px) keeps it from getting too big. */}
              <div className="flex items-center justify-center">
                {project.images ? (
                  // several pictures: the slanted stack you can click through
                  <div className="w-full">
                    <ImageStack images={project.images} title={project.title} />
                  </div>
                ) : project.image ? (
                  <img
                    src={project.image}
                    alt={`${project.title} screenshots`}
                    className="max-h-72 w-auto object-contain"
                  />
                ) : (
                  // no photo yet: a simple placeholder
                  <p className="text-center font-medium text-rose-deep">
                    Preview coming soon
                  </p>
                )}
              </div>

              {/* ---------- RIGHT: the info ---------- */}
              <div>
                <h3 className="font-display text-3xl font-bold">{project.title}</h3>

                {/* subtitle: the full name of the project, in the same color as the title */}
                <p className="mt-1 text-lg font-semibold">{project.subtitle}</p>

                <p className="mt-4 text-justify text-lg leading-relaxed">{project.description}</p>

                {/* what I personally did: a team project needs this line, so it is easy to see */}
                <p className="mt-4 text-justify text-base font-medium leading-relaxed">{project.role}</p>

                {/* a thin pink line between the description and the technologies.
                    bg-rose/50 = pink at 50% opacity, so the line is see-through. */}
                <div className="mt-6 h-px bg-rose/50" />

                {/* the technologies (no heading above them): the logo, then the name
                    beside it, inside a pill. bg-white/50 = white at 50% opacity, so the
                    pill is half see-through. No outline. */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1.5 rounded-lg bg-white/50 px-3 py-1.5 text-xs font-medium"
                    >
                      <img src={techIcons[tag]} alt="" className="h-4 w-4" />
                      {tag}
                    </span>
                  ))}
                </div>

                {/* the links sit side by side (flex), and wrap to a new line on small screens */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {/* the Visit Site link only shows if this project has a "demo" link.
                      "project.demo && (...)" means: if demo exists, draw this. */}
                  {project.demo && (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border-2 border-[#2a1722] bg-[#2a1722] px-5 py-3 text-sm font-semibold leading-none text-[#f8e8ee] transition-colors hover:border-[#e8a5b5] hover:bg-[#e8a5b5] hover:text-[#2a1722]"
                    >
                      Visit Site
                    </a>
                  )}

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-transparent px-5 py-3 text-sm font-semibold leading-none text-rose-deep transition-colors hover:text-ink"
                  >
                    View on GitHub
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Projects
