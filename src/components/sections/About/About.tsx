import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { SectionHeading } from '../../ui/SectionHeading'

gsap.registerPlugin(ScrollTrigger)

/**
 * About paragraph — Content §2 exactly. **bold** = highlight words: they get
 * the brand gradient when the scroll-scrub lights them up.
 */
const PARAGRAPH: Array<{ text: string; highlight?: boolean }> = [
  { text: 'Hi, I\u2019m ' },
  { text: 'Madhav', highlight: true },
  { text: ', an ' },
  { text: 'Instrumentation & Control Engineering', highlight: true },
  { text: ' student at NIT Jalandhar, growing from a ' },
  { text: 'full-stack developer', highlight: true },
  { text: ' into an ' },
  { text: 'AI engineer', highlight: true },
  { text: '. I like ' },
  { text: 'combining creativity with logic', highlight: true },
  { text: ', and building where ' },
  { text: 'hardware, software and data', highlight: true },
  { text: ' meet — from a BLE sensor pipeline at IIT Ropar and a breathing-detection radar to retail analytics on 1M+ rows. Right now I\u2019m going deep on LLMs, RAG, agents, LangGraph and MCP.' },
]

const STATS = [
  { value: 250, suffix: '+', label: 'LeetCode' },
  { label: 'Open to open source' },
  { label: 'IIT Ropar research intern' },
] as const

const SKILL_GROUPS: Array<{ group: string; items: string[] }> = [
  { group: 'Languages', items: ['C', 'C++', 'Python', 'JavaScript', 'TypeScript', 'HTML', 'CSS'] },
  { group: 'Frontend', items: ['React', 'React Router', 'Axios', 'GSAP'] },
  { group: 'Backend & DB', items: ['FastAPI', 'Node.js', 'Express', 'REST', 'JWT', 'PostgreSQL', 'MySQL', 'MongoDB', 'Supabase'] },
  { group: 'Data & Vision', items: ['Pandas', 'NumPy', 'SQL', 'Power BI', 'RFM analysis', 'data cleaning', 'OpenCV'] },
  { group: 'AI / LLM', items: ['LangChain', 'LangGraph', 'RAG', 'MCP', 'Ollama'] },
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
      const words = paraRef.current?.querySelectorAll<HTMLElement>('[data-word]')
      if (words && words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.2 },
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
      ScrollTrigger.batch(root.querySelectorAll('[data-chip]'), {
        start: 'top 88%',
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { y: 20, opacity: 0, clipPath: 'inset(0 0 100% 0)' },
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
      gsap.set(root.querySelectorAll('[data-chip]'), { y: 20, opacity: 0, clipPath: 'inset(0 0 100% 0)' })

      return () => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger === paraRef.current || t.trigger === root) t.kill()
        })
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  // ---- Stat count-up (250+ LeetCode) on enter ----
  useGSAP(
    () => {
      const counters = rootRef.current?.querySelectorAll<HTMLElement>('[data-count]')
      if (!counters?.length || reducedMotion) return
      counters.forEach((el) => {
        const target = Number(el.dataset.count)
        const obj = { v: 0 }
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          snap: { v: 1 },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.v)}${el.dataset.suffix ?? ''}`
          },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  )

  return (
    <section ref={rootRef} id="about" className="mx-auto max-w-5xl px-4 py-24">
      <SectionHeading kicker="About" title="From full-stack to AI engineer" />

      {/* Paragraph, large type; words light up on scroll */}
      <p
        ref={paraRef}
        aria-label="Hi, I'm Madhav, an Instrumentation and Control Engineering student at NIT Jalandhar, growing from a full-stack developer into an AI engineer. I like combining creativity with logic, and building where hardware, software and data meet — from a BLE sensor pipeline at IIT Ropar and a breathing-detection radar to retail analytics on 1M+ rows. Right now I'm going deep on LLMs, RAG, agents, LangGraph and MCP."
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
              </span>{ ' '}
          ),
        ),
        )}
      </p>

      {/* Stat chips */}
      <ul className="mt-10 flex flex-wrap gap-3" aria-label="Highlights">
        {STATS.map((s) => (
          <li
            key={s.label}
            className="flex items-baseline gap-2 rounded-pill border border-line bg-surface px-4 py-2 font-mono text-sm text-text"
          >
            {'value' in s && typeof s.value === 'number' ? (
              <>
                <span data-count={s.value} data-suffix={s.suffix}>
                  0+
                </span>
                <span className="text-text-muted">{s.label}</span>
              </>
            ) : (
              <span className="text-text-muted">{s.label}</span>
            )}
          </li>
        ))}
      </ul>

      {/* Skills grid */}
      <div className="mt-14 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {SKILL_GROUPS.map((g) => (
          <div key={g.group}>
            <h3 className="font-mono text-xs uppercase tracking-widest text-brand-teal">{g.group}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <li key={item} data-chip className={chipClass}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Beyond code (optional strip) */}
      <div className="mt-14">
        <h3 className="font-mono text-xs uppercase tracking-widest text-text-muted">Beyond code</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {BEYOND.map((b) => (
            <li key={b} data-chip className={chipClass}>
              {b}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
