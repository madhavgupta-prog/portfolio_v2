# PROGRESS — MG Portfolio

> Updated at the end of every phase (see rule in CLAUDE.md). A new session should
> resume from this file, then verify against the code (`git log --oneline`, `git status`).

## Phases

| Phase | Status | Notes |
|---|---|---|
| 1. Scaffold, tokens, Lenis+ScrollTrigger, shells, route skeleton | ✅ done (commit `efb65f4`, `4168f7c`) | Vite + React 19 + TS 5.9 strict + Tailwind v4 CSS-first + GSAP/@gsap/react + Lenis. `public/logo.svg` + `favicon.svg` from prototype M/G geometry. |
| Hero wordmark | ✅ done (commit `3a53a60`) | `<h1>` name replaced by `/madhav-wordmark.png` (PNG added by owner) with text fallback if missing. |
| 2. Preloader + intro orchestration | ✅ done (this commit) | See "Phase 2 notes" below. |
| 3. Hero + avatar | ⬜ next | Real avatar cut-out, hero stagger hooks wired to the intro's open phase. |
| 4. About | ⬜ | |
| 5. Journey trace (10 nodes) | ⬜ | |
| 6. Projects (deck→spread, 4 tabs, "Also built" row) | ⬜ | |
| 7. Certificates slider | ⬜ | |
| 8. Contact + backend | ⬜ | |
| 9. Footer counters + music | ⬜ | |
| 10. Perf/a11y pass | ⬜ | |

## Phase 2 notes (what exists, where)

- `src/context/IntroContext.tsx` — `phase: 'trace' | 'open' | 'done'`, `skip()`, `finish()`.
- `src/components/preloader/Preloader.tsx` — orchestrator: once-per-session via
  `sessionStorage['introSeen']`, WebGL/reduced-motion gating, 2.5 s chunk timeout →
  CSS fallback, Esc/click skip (interrupts the trace via `logoScene.interrupt()`),
  Lenis stop/start, `ScrollTrigger.refresh()` after open, full disposal.
- `src/components/preloader/logoScene.ts` — Three.js scene ported from
  `reference/ai_studio_code.html`. API: `ready`, `playTrace()`, `interrupt()`,
  `getLogoGroup()`, `dispose()`. Timings: trace 2.4 s (M → tip glides back to
  centre junction → G), glow pulse 1.1 s, open ≈ 1.2 s. Finite RAF, pixel-ratio
  cap 1.5, visibilitychange pause, OutputPass.
- `src/components/preloader/openSequence.ts` — DOM side of the open phase
  (loader bg fade ≈ 0.8 s + tail ≈ 1.2 s total), waits for `fonts.ready` +
  wordmark/avatar image decode in parallel.
- `src/components/preloader/PreloaderFallback.tsx` — CSS/SVG ghost logo for
  no-WebGL / reduced-motion / slow-or-failed three chunk.
- `src/lib/webgl.ts`, `src/hooks/useReducedMotion.ts` — feature checks.
- `three` is a separate lazy chunk (`logoScene-*.js`, ~144 KB gz); initial JS
  ~137 KB gz (budget 250 KB gz). ✔ build + typecheck + lint clean.

### Dev replay of the intro

`?intro=1` on any URL clears the `introSeen` sessionStorage key so the intro
replays. Guarded by `import.meta.env.DEV` — it is dead code in production builds.
Also: close the tab or clear sessionStorage to replay.

## Decisions already made (keep)

- Only 4 project tabs: All · Core/IoT · Technical · Analytical.
- "Also built" = compact row of small cards below the grid (not a tab, not in the deck).
- Journey = 10 nodes.
- Section order: Hero → About → Journey → Projects → Certificates → Contact → Footer.
- Name = Madhav Gupta (MG).
- No phone number, no CGPA, no LTE module name anywhere.
- Never invent content; use only `docs/04-Content.md`.

## Dev commands

- `npm run dev` — dev server
- `npm run build` — typecheck + production build
- `npm run typecheck` / `npm run lint`
- Replay intro (dev): `http://localhost:5173/?intro=1`

## Known issues / TODOs

- The logo→navbar handoff tween is an approximation (NDC-scaled position/scale);
  exact unprojection polish lands with the hero work in Phase 3.
- Hero stagger hooks: the open sequence currently only fades the loader; the
  per-element hero stagger is Phase 3 work (hooks exist in the orchestrator flow).
- `avatar.webp` is still a placeholder until the owner supplies the cut-out.
- `public/audio/` is empty; music toggle shows "Track coming soon".
