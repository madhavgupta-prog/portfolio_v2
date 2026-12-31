import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useIntro } from '../../context/IntroContext'
import { hasWebGL } from '../../lib/webgl'
import { INTRO_SEEN_KEY, introReplayMode, markIntroSeen } from '../../lib/intro'
import { introDebug } from '../../lib/debug'
import { PreloaderFallback } from './PreloaderFallback'
import { runOpenSequence } from './openSequence'
import type { LogoScene } from './logoScene'

const CHUNK_TIMEOUT_MS = 2500
const OPEN_DURATION_MS = 1200

function hasSeenIntro(): boolean {
  if (introReplayMode() === 'force') return false
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

/** Resolve when the webfonts and the hero wordmark/avatar images are usable. */
function whenAssetsReady(): Promise<void> {
  const fonts: Promise<unknown> =
    'fonts' in document ? document.fonts.ready : Promise.resolve()
  const imgs = Array.from(document.images).filter((img) =>
    /madhav-wordmark|avatar/.test(img.src),
  )
  const decoded = Promise.allSettled(
    imgs.map((img) =>
      img.complete && img.naturalWidth > 0
        ? Promise.resolve()
        : new Promise<void>((res) => {
            img.addEventListener('load', () => res(), { once: true })
            img.addEventListener('error', () => res(), { once: true })
          }),
    ),
  )
  return Promise.all([fonts, decoded]).then(() => undefined)
}

/**
 * Intro orchestrator (TRD §4.9). Decides WebGL vs fallback, lazy-imports the
 * Three module, plays trace → glow → open, handles skip (Esc/click),
 * once-per-session and full disposal of the WebGL scene.
 */
export function Preloader() {
  const { phase, skip, finish } = useIntro()
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<LogoScene | null>(null)
  const [showFallback, setShowFallback] = useState(false)
  const [mounted] = useState(
    // Render the WebGL intro only if it can actually run (TRD §4.8).
    () => {
      const reasons: string[] = []
      if (hasSeenIntro()) reasons.push('seen this session')
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reasons.push('prefers-reduced-motion')
      }
      if (!hasWebGL()) reasons.push('no WebGL')
      const mode = introReplayMode()
      if (mode === 'replay') reasons.push('replay: session flag cleared (?intro=1)')
      if (mode === 'force') {
        reasons.push('forced (?intro=force — ignoring seen/reduced-motion)')
      }
      const eligible = reasons.length === 0 || mode === 'force'
      introDebug(
        eligible ? 'preloader will run' : 'preloader skipped',
        reasons.length ? reasons.join(', ') : '(no skip reasons)',
      )
      return eligible
    },
  )

  // Skipped modes: mark seen once so later visits skip too.
  useEffect(() => {
    if (!mounted && !hasSeenIntro()) markIntroSeen()
  }, [mounted])

  useEffect(() => {
    if (!mounted || !containerRef.current) return

    let cancelled = false
    let cleanupOpen: (() => void) | null = null
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis

    document.body.classList.add('intro-lock')
    lenis?.stop()

    // Start the three chunk download immediately (it may already be in flight).
    const chunkPromise: Promise<typeof import('./logoScene')> = import('./logoScene')
    const chunkOrTimeout: Promise<typeof import('./logoScene') | 'timeout'> = Promise.race([
      chunkPromise,
      new Promise<'timeout'>(() => {}),
    ])

    const fallbackTimeout = setTimeout(() => {
      if (!cancelled && !sceneRef.current) setShowFallback(true)
    }, CHUNK_TIMEOUT_MS)

    const handOffToNavbar = (scene: LogoScene) => {
      // TRD §4.6: tween the logo group from the trace-end pose to the navbar
      // logo's on-screen rect, using true unprojection onto the logo plane
      // (z = 0 in the group's local space, camera now face-on at (0,0,5.2)).
      const logoImg = document.querySelector<HTMLImageElement>('header img[alt="MG logo"]')
      if (!logoImg) return null
      const rect = logoImg.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const group = scene.getLogoGroup()

      // Unproject the rect centre and a width probe onto the plane z=0.
      const targetCenter = scene.screenToWorldOnPlane(cx, cy)
      const edge = scene.screenToWorldOnPlane(cx + rect.width / 2, cy)
      const halfWidthWorld = Math.abs(edge.x - targetCenter.x)

      // The logo group spans ≈3 world units wide (x ∈ [-1.5, 0.8]); scale so
      // its full width matches the navbar rect, and centre it on the rect.
      const LOGO_WORLD_WIDTH = 3.0
      const s = (halfWidthWorld * 2) / LOGO_WORLD_WIDTH
      return {
        play: () => {
          gsap.to(group.position, {
            x: targetCenter.x,
            y: targetCenter.y,
            z: 0,
            duration: OPEN_DURATION_MS / 1000,
            ease: 'power3.inOut',
          })
          gsap.to(group.scale, {
            x: s,
            y: s,
            z: s,
            duration: OPEN_DURATION_MS / 1000,
            ease: 'power3.inOut',
          })
        },
      }
    }

    const playOpen = async (): Promise<void> => {
      markIntroSeen()
      const scene = sceneRef.current

      // Wait for fonts + hero images so nothing pops in underneath, then open:
      // bg fades, logo flies to the navbar slot, hero staggers in.
      await whenAssetsReady()
      if (cancelled) return

      if (scene) {
        const target = handOffToNavbar(scene)
        target?.play()
      }
      const canvas = scene?.canvas ?? null
      const openDone = new Promise<void>((resolve) => {
        if (!containerRef.current) return resolve()
        cleanupOpen = runOpenSequence(containerRef.current, canvas, resolve)
      })

      // The hero stagger chains onto the open phase start (Design §2):
      // release the scroll lock immediately. NOTE: finish() must wait until
      // the flight ends — the context 'done' phase unmounts the WebGL canvas.
      document.body.classList.remove('intro-lock')
      lenis?.start()

      await openDone
      finish()
      // Layout settled under the overlay — recalc every trigger.
      ScrollTrigger.refresh()
    }

    const run = async () => {
      try {
        const mod = await chunkOrTimeout
        if (cancelled || !containerRef.current) return

        if (mod === 'timeout') {
          // three chunk not ready within budget → CSS fallback, short beat, done.
          setShowFallback(true)
          await new Promise((r) => setTimeout(r, 600))
          if (cancelled) return
          markIntroSeen()
          finish()
          return
        }
        setShowFallback(false)

        const scene = mod.createLogoScene(containerRef.current)
        sceneRef.current = scene
        await scene.ready
        if (cancelled) return

        await scene.playTrace()
        if (cancelled) return

        await playOpen()
      } catch {
        // Chunk failed to load → graceful fallback.
        setShowFallback(true)
        setTimeout(() => {
          markIntroSeen()
          finish()
        }, 600)
      }
    }

    void run()

    return () => {
      cancelled = true
      clearTimeout(fallbackTimeout)
      cleanupOpen?.()
      sceneRef.current?.dispose()
      sceneRef.current = null
      document.body.classList.remove('intro-lock')
      lenis?.start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted])

  // The open sequence runs from the context, so it needs access to the latest
  // scene — expose skip by interrupting the running trace.
  useEffect(() => {
    if (phase !== 'trace' && sceneRef.current) {
      sceneRef.current.interrupt()
    }
  }, [phase])

  // Esc / click to skip.
  useEffect(() => {
    if (!mounted) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mounted, skip])

  const handleClick = useCallback(() => {
    if (phase === 'trace') skip()
  }, [phase, skip])

  // If the intro is over (or never ran), render nothing.
  if (!mounted || phase === 'done') return null

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Loading — press Escape to skip"
      onClick={handleClick}
      className="fixed inset-0 z-100 cursor-pointer bg-bg-preload"
    >
      {showFallback && <PreloaderFallback />}
      <button
        type="button"
        onClick={skip}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-pill border border-brand-green/40 bg-white/5 px-5 py-2 font-mono text-xs uppercase tracking-widest text-brand-mint backdrop-blur"
      >
        Skip intro
      </button>
    </div>
  )
}
