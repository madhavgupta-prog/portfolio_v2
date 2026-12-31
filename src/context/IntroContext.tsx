import { createContext, useContext, useState, type ReactNode } from 'react'
import { introWillPlay, introReplayMode } from '../lib/intro'

export type IntroPhase = 'trace' | 'open' | 'done'

interface IntroState {
  phase: IntroPhase
  /** Skip / complete the intro immediately (Esc or click). */
  skip: () => void
  /** Called by the orchestrator when the open sequence finishes. */
  finish: () => void
  /** True when the WebGL intro is actually running this visit. */
  isPlaying: boolean
}

const IntroContext = createContext<IntroState | null>(null)

export function IntroProvider({ children }: { children: ReactNode }) {
  // Evaluated once: if the intro can't/won't run, we start at 'done' so the
  // hero plays its short 0.6 s stagger instead of waiting forever.
  const [willPlay] = useState(() => introReplayMode() !== 'none' || introWillPlay())
  const [phase, setPhase] = useState<IntroPhase>(() => (willPlay ? 'trace' : 'done'))

  return (
    <IntroContext.Provider
      value={{
        phase,
        isPlaying: willPlay && phase !== 'done',
        skip: () => setPhase((p) => (p === 'trace' ? 'open' : 'done')),
        finish: () => setPhase('done'),
      }}
    >
      {children}
    </IntroContext.Provider>
  )
}

export function useIntro(): IntroState {
  const ctx = useContext(IntroContext)
  if (!ctx) throw new Error('useIntro must be used within IntroProvider')
  return ctx
}
