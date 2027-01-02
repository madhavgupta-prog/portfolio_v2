import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/**
 * About paragraph (owner-approved wording). Highlight runs get the brand
 * gradient when the scroll-scrub lights them up.
 */
const PARAGRAPH: Array<{ text: string; highlight?: boolean }> = [
  { text: 'Hi, I\u2019m ' },
  { text: 'Madhav', highlight: true },
  { text: ', an ' },
  { text: 'Instrumentation & Control Engineering', highlight: true },
  { text: ' student at NIT Jalandhar. ' },
  { text: 'Constantly learning', highlight: true },
  { text: ', ' },
  { text: 'constantly improving', highlight: true },
  { text: ' — I embrace new ideas and turn them into ' },
  { text: 'actionable outcomes', highlight: true },
  { text: '.' },
]

const SKILL_GROUPS: Array<{ group: string; items: string[] }> = [
  { group: 'Languages', items: ['C', 'C++', 'Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS'] },
  { group: 'Frontend', items: ['React', 'React Router', 'Axios', 'GSAP'] },
  { group: 'Backend & DB', items: ['FastAPI', 'Node.js', 'Express', 'REST', 'JWT', 'PostgreSQL', 'MySQL', 'MongoDB', 'Supabase'] },
  { group: 'Data & Vision', items: ['Pandas', 'NumPy', 'SQL', 'Power BI', 'RFM analysis', 'data cleaning', 'OpenCV'] },
  { group: 'AI / LLM', items: ['RAG', 'Ollama', 'Groq', 'learning more\u2026'] },
  { group: 'Core & Hardware', items: ['Arduino', 'ESP32', 'Portenta H7', 'Nicla Sense ME', 'CRO', 'MATLAB/Simulink'] },
  { group: 'Tools', items: ['Git', 'GitHub Actions', 'Docker', 'Postman', 'VS Code', 'Vercel', 'Figma', 'Excel'] },
  { group: 'CS fundamentals', items: ['DSA', 'OOP', 'DBMS', 'OS', 'CN'] },
]

const BEYOND = ['Competitive dance', 'Singing', 'Photography', 'Sports', 'UI/UX trends', 'Gen AI']

/** Split every run into word spans (real text stays in the DOM for SRs). */
function splitWords(text: string): string[] {
  return text.split(/(\s+)/).filter((w) => w.length > 0)
}

const chipClass =
  'rounded-pill border border-line bg-surface px-3 py-1.5 font-body text-sm text-text-muted transition-all duration-300 hover:border-brand-green/50 hover:text-text hover:shadow-[0_0_16px_rgba(65,223,151,0.18)]'
const chipSoftClass =
  'rounded-pill border border-dashed border-line bg-surface/60 px-3 py-1.5 font-body text-sm italic text-text-muted/70'

export function About() {
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const paraRef = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      if (reducedMotion) {
        gsap.set(root.querySelectorAll('[data-chip]'), { clearProps: 'all' })
        return
      }

      // ---- Word-by-word scroll highlight on the paragraph ----
      // Un-lit words sit at 0.45 opacity (≈4.6:1 on the bg — WCAG AA), not a
      // theatrical 0.2: the dim state must still be readable text, and a11y
      // tools measure the resting state too.
      const words = paraRef.current?.querySelectorAll<HTMLElement>('[data-word]')
      if (words && words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.45 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.06,
            scrollTrigger: {
              trigger: paraRef.current,
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: 0.4,
            },
          },
        )
      }

      // ---- Skill chips reveal in batches ----
      // Pre-reveal state is opacity 0.45 (readable, axe-clean) rather than 0:
      // content must never be fully invisible before its trigger fires.
      ScrollTrigger.batch(root.querySelectorAll('[data-chip]'), {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 20, opacity: 0.45, clipPath: 'inset(0 0 100% 0)' },
            {
              y: 0,
              opacity: 1,
              clipPath: 'inset(0 0 0% 0)',
              duration: 0.55,
              stagger: 0.04,
              ease: 'power3.out',
              overwrite: true,
            },
          ),
      })
      // pre-hide chips only when motion is on (after the batch setup so SSR/
      // no-JS still shows them if scripts die)
      gsap.set(root.querySelectorAll('[data-chip]'), { y: 20, opacity: 0.45, clipPath: 'inset(0 0 100% 0)' })

      return () => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger === paraRef.current || t.trigger === root) t.kill()
        })
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  return (
    <section ref={rootRef} id="about" className="relative py-24">
      {/* Giant translucent vertical ABOUT word in the far-left gutter — outside
          the content column (≥1024px only). */}
      <span
        aria-hidden
        className="
          pointer-events-none absolute left-2 top-1/2 z-0 hidden -translate-y-1/2 select-none
          font-display text-[9rem] font-bold uppercase leading-none tracking-tight
          text-transparent opacity-[0.08] [writing-mode:vertical-rl] lg:block xl:text-[11rem]
        "
        style={{ WebkitTextStroke: '2px #3DB9AC' }}
      >
        ABOUT
      </span>
      {/* Content column: extra left padding ≥1024px so it clears the gutter word. */}
      <div className="mx-auto max-w-5xl px-4 lg:pl-40 lg:pr-8">
        <div className="relative">

      {/* Paragraph, large type; words light up on scroll */}
      <p
        ref={paraRef}
        aria-label="Hi, I'm Madhav, an Instrumentation and Control Engineering student at NIT Jalandhar. Constantly learning, constantly improving — I embrace new ideas and turn them into actionable outcomes."
        className="max-w-4xl font-display text-[clamp(1.5rem,1.1rem+2.2vw,3rem)] leading-snug text-text"
      >
        {PARAGRAPH.map((run, i) =>
          splitWords(run.text).map((w, j) =>
            /^\s+$/.test(w) ? (
              ' '
            ) : (
              <span
                key={`${i}-${j}`}
                data-word
                className={
                  run.highlight
                    ? 'bg-[linear-gradient(90deg,#3DB9AC,#41DF97)] bg-clip-text text-transparent'
                    : undefined
                }
              >
                {w}
              </span>
            ),
          ),
        )}
      </p>

      {/* Skills grid */}
      <div className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {SKILL_GROUPS.map((g) => (
          <div key={g.group}>
            <p className="font-mono text-xs uppercase tracking-widest text-brand-teal" aria-hidden="true">{g.group}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label={g.group}>
              {g.items.map((item) => (
                <li
                  key={item}
                  data-chip
                  className={item.endsWith('\u2026') ? chipSoftClass : chipClass}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Beyond code (optional strip) */}
      <div className="mt-14">
        <p className="font-mono text-xs uppercase tracking-widest text-text-muted" aria-hidden="true">Beyond code</p>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Beyond code">
          {BEYOND.map((b) => (
            <li key={b} data-chip className={chipClass}>
              {b}
            </li>
          ))}
        </ul>
      </div>
        </div>
      </div>
    </section>
  )
}
