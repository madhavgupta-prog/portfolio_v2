import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Expected track path (owner drops a file here later). When it is missing the
 * toggle stays visible but disabled with a "Track coming soon" tooltip — no
 * broken UI, no console errors.
 */
const TRACK_SRC = '/audio/track.mp3'
const STORE_KEY = 'audio-pref' // 'on' | 'off'

/**
 * Floating music toggle (bottom-left, persistent across the page).
 * TRD §7: single <audio loop preload="none">, never autoplays, muted by
 * default, starts only on a click, choice remembered in localStorage, fades
 * volume 0↔0.6 over 400 ms, pauses when the tab is hidden. If the track file
 * does not exist, the button shows the "coming soon" state and does nothing.
 */
export function AudioToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [available, setAvailable] = useState<boolean | null>(null) // null = probing
  const [playing, setPlaying] = useState(false)

  // Probe for the track file once (ranged GET; downloads at most 1 byte). A
  // missing file can come back as a 200 SPA-fallback (HTML), so the
  // content type must actually be audio/*.
  useEffect(() => {
    let cancelled = false
    fetch(TRACK_SRC, { headers: { Range: 'bytes=0-0' } })
      .then((res) => {
        const type = res.headers.get('content-type') ?? ''
        if (!cancelled) setAvailable(res.ok && type.startsWith('audio'))
      })
      .catch(() => {
        if (!cancelled) setAvailable(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Fade volume 0↔0.6 (rAF-based — a 400 ms fade doesn't need GSAP).
  const fadeTo = useCallback((target: number, done?: () => void) => {
    const audio = audioRef.current
    if (!audio) return done?.()
    const from = audio.volume
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min((t - t0) / 400, 1)
      audio.volume = from + (target - from) * p
      if (p < 1) requestAnimationFrame(step)
      else done?.()
    }
    requestAnimationFrame(step)
  }, [])

  // Pause while the tab is hidden.
  useEffect(() => {
    const onVis = () => {
      const audio = audioRef.current
      if (!audio || !playing) return
      if (document.hidden) {
        audio.pause()
      } else {
        void audio.play().catch(() => setPlaying(false))
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [playing])

  const startPlayback = useCallback(() => {
    let audio = audioRef.current
    if (!audio) {
      audio = new Audio(TRACK_SRC)
      audio.loop = true
      audio.preload = 'none'
      audio.volume = 0
      audioRef.current = audio
    }
    void audio.play().then(() => {
      fadeTo(0.6)
      setPlaying(true)
      try {
        localStorage.setItem(STORE_KEY, 'on')
      } catch {
        /* ignore */
      }
    }).catch(() => {
      // Playback refused or the file vanished — never leave a stuck state.
      setPlaying(false)
      setAvailable(false)
    })
  }, [fadeTo])

  const stopPlayback = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    fadeTo(0, () => {
      audio.pause()
    })
    setPlaying(false)
    try {
      localStorage.setItem(STORE_KEY, 'off')
    } catch {
      /* ignore */
    }
  }, [fadeTo])

  const onToggle = () => {
    if (available !== true) return
    if (playing) stopPlayback()
    else startPlayback()
  }

  const label = available === false ? 'Music track coming soon' : playing ? 'Mute music' : 'Play music'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={available === true ? playing : undefined}
      title={available === false ? 'Track coming soon' : label}
      disabled={available === false}
      className={`fixed bottom-6 left-6 z-40 flex h-11 items-center gap-2 rounded-pill border px-4 transition-colors duration-300 ${available === false
          ? 'cursor-default border-line bg-surface text-text-muted opacity-60'
          : playing
            ? 'border-brand-green/60 bg-surface text-brand-green'
            : 'border-line bg-surface text-text-muted hover:text-brand-green'
        }`}
    >
      {available === false ? (
        // Unavailable: slashed note
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V6l8-2v11" />
          <circle cx="6.5" cy="18.5" r="2.5" />
          <circle cx="14.5" cy="15.5" r="2.5" />
          <line x1="3" y1="3" x2="21" y2="21" />
        </svg>
      ) : playing ? (
        // Playing: animated equaliser bars
        <span aria-hidden className="flex h-4 items-end gap-0.75">
          <span className="w-0.75 animate-[eq_1s_ease-in-out_infinite] rounded-pill bg-current" style={{ animationDelay: '0ms' }} />
          <span className="w-0.75 animate-[eq_1s_ease-in-out_infinite] rounded-pill bg-current" style={{ animationDelay: '150ms' }} />
          <span className="w-0.75 animate-[eq_1s_ease-in-out_infinite] rounded-pill bg-current" style={{ animationDelay: '300ms' }} />
        </span>
      ) : (
        // Muted: plain note
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V6l8-2v11" />
          <circle cx="6.5" cy="18.5" r="2.5" />
          <circle cx="14.5" cy="15.5" r="2.5" />
        </svg>
      )}
      <span className="font-mono text-[10px] uppercase tracking-widest">
        {available === false ? 'Coming soon' : playing ? 'Music on' : 'Music'}
      </span>
    </button>
  )
}
