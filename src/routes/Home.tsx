import { Hero } from '../components/sections/Hero/Hero'
import { About } from '../components/sections/About/About'
import { Journey } from '../components/sections/Journey/Journey'
import { Projects } from '../components/sections/Projects/Projects'
import { Certificates } from '../components/sections/Certificates/Certificates'
import { Contact } from '../components/sections/Contact/Contact'

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Journey />
      <Projects />
      <Certificates />
      <Contact />
    </main>
  )
}
