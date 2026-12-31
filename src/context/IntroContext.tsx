import { createContext, useContext, useState, type ReactNode } from 'react'

export type IntroPhase = 'trace' | 'open' | 'done'

interface IntroState {
  phase: IntroPhase
  /** Skip / complete the intro immediately (Esc or click). */
  skip: () => void
  /** Called by the orchestrator when the open sequence finishes. */
  finish: () => void
}

const IntroContext = createContext<IntroState | null>(null)

export function IntroProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase>('trace')
  return (
    <IntroContext.Provider
      value={{
        phase,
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
