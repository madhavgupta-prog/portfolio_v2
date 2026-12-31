import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useIntro } from '../../context/IntroContext'
import { hasWebGL } from '../../lib/webgl'
import { PreloaderFallback } from './PreloaderFallback'
import { runOpenSequence } from './openSequence'
import type { LogoScene } from './logoScene'

const SESSION_KEY = 'introSeen'
const SCENE_CHUNK = () => import('./logoScene')
const CHUNK_TIMEOUT_MS = 2500
const OPEN_DURATION_MS = 1200

/** Dev-only replay: ?intro=1 clears the session flag. Stripped from prod builds. */
function shouldForceReplay(): boolean {
  if (import.meta.env.DEV) {
    try {
      return new URLSearchParams(window.location.search).get('intro') === '1'
    } catch {
      /* ignore */
    }
  }
  return false
}

function hasSeenIntro(): boolean {
  if (shouldForceReplay()) {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      /* ignore */
    }
    return false
  }
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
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

function markSeen(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    /* ignore */
  }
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
    () =>
      !(
        hasSeenIntro() ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !hasWebGL()
      ),
  )

  // Skipped modes: mark seen once so later visits skip too.
  useEffect(() => {
    if (!mounted && !hasSeenIntro()) markSeen()
  }, [mounted])

  useEffect(() => {
    if (!mounted || !containerRef.current) return

    let cancelled = false
    let cleanupOpen: (() => void) | null = null
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis

    document.body.classList.add('intro-lock')
    lenis?.stop()

    // Start the three chunk download immediately (it may already be in flight).
    const chunkPromise: Promise<typeof import('./logoScene')> = SCENE_CHUNK()
    const chunkOrTimeout: Promise<typeof import('./logoScene') | 'timeout'> = Promise.race([
      chunkPromise,
      new Promise<'timeout'>(() => {}),
    ])

    const fallbackTimeout = setTimeout(() => {
      if (!cancelled && !sceneRef.current) setShowFallback(true)
    }, CHUNK_TIMEOUT_MS)

    const handOffToNavbar = (scene: LogoScene) => {
      // TRD §4.6: tween the logo group toward the navbar logo's screen rect.
      const logoImg = document.querySelector<HTMLImageElement>('header img[alt="MG logo"]')
      if (!logoImg) return null
      const rect = logoImg.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const ndcX = (cx / window.innerWidth) * 2 - 1
      const ndcY = -(cy / window.innerHeight) * 2 + 1
      // Approximate world-space handoff: move/scale the group toward the
      // navbar logo slot while the loader bg fades (exact unprojection polish
      // lands with the hero work in Phase 3).
      const group = scene.getLogoGroup()
      const targetScale = rect.width / (window.innerWidth * 0.35)
      return {
        play: () => {
          gsap.to(group.position, {
            x: ndcX * 1.75,
            y: ndcY * 1.1,
            duration: OPEN_DURATION_MS / 1000,
            ease: 'power3.inOut',
          })
          gsap.to(group.scale, {
            x: targetScale,
            y: targetScale,
            z: targetScale,
            duration: OPEN_DURATION_MS / 1000,
            ease: 'power3.inOut',
          })
        },
      }
    }

    const playOpen = async (): Promise<void> => {
      markSeen()
      const scene = sceneRef.current

      if (scene) {
        const target = handOffToNavbar(scene)
        target?.play()
      }

      // Open waits for fonts + hero images so nothing pops in underneath.
      await Promise.all([
        whenAssetsReady(),
        new Promise<void>((resolve) => {
          if (!containerRef.current) return resolve()
          cleanupOpen = runOpenSequence(containerRef.current, resolve)
        }),
      ])

      scene?.dispose()
      sceneRef.current = null
      document.body.classList.remove('intro-lock')
      lenis?.start()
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
          markSeen()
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
          markSeen()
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
      className="fixed inset-0 z-[100] cursor-pointer bg-bg-preload"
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


