import { Button } from '../../../components/ui/Button'
import { useState } from 'react'

/** Placeholder hero — real avatar cut-out + intro stagger land in Phase 3. */
export function Hero() {
  const [wordmarkOk, setWordmarkOk] = useState(true)
  return (
    <section id="home" className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-green/10 blur-3xl"
      />
      <div className="relative z-10 text-center">
        <h1>
          {wordmarkOk ? (
            <img
              src="/madhav-wordmark.png"
              alt="MADHAV"
              width={960}
              height={168}
              onError={() => setWordmarkOk(false)}
              className="mx-auto w-full max-w-xl drop-shadow-[0_0_24px_rgba(65,223,151,0.25)]"
            />
          ) : (
            <span className="font-display text-5xl font-bold md:text-7xl">Madhav Gupta</span>
          )}
        </h1>
        <p className="mt-4 font-mono text-sm uppercase tracking-widest text-text-muted">
          IoT · Full-Stack · AI Engineer
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button href="#projects">View Projects</Button>
          <Button href="#contact" variant="outline">
            Get in Touch
          </Button>
        </div>
      </div>
    </section>
  )
}
