import { lazy, Suspense } from 'react'
import { Hero } from '../components/sections/Hero/Hero'
import { About } from '../components/sections/About/About'
import { Journey } from '../components/sections/Journey/Journey'
import { Projects } from '../components/sections/Projects/Projects'
import { Certificates } from '../components/sections/Certificates/Certificates'

// Phase 10 perf: the Contact section (with RHF + Zod + resolvers, ~20 KB gz)
// is split into its own chunk, downloaded only when Contact is near the
// viewport — it sits at the very bottom of the page, below everything.
const Contact = lazy(() =>
  import('../components/sections/Contact/Contact').then((m) => ({ default: m.Contact })),
)

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Journey />
      <Projects />
      <Certificates />
      <Suspense fallback={<div id="contact" className="min-h-[60vh]" aria-hidden="true" /> }>
        <Contact />
      </Suspense>
    </main>
  )
}
