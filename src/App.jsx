import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Skills from './components/Skills'
import Education from './components/Education'
import Contact from './components/Contact'
import SectionDivider from './components/SectionDivider'

function App() {
  return (
    <>
      {/* Soft blurred pink circles behind everything */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 top-20 h-96 w-96 rounded-full bg-rose/30 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-lavender/50 blur-3xl" />
      </div>

      <Navbar />
      <Hero />
      <SectionDivider />
      <Projects />
      <SectionDivider />
      <Skills />
      <SectionDivider />
      <Education />
      <Contact />
    </>
  )
}

export default App
