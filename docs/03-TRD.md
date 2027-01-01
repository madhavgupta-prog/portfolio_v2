# TRD v3 — MG Portfolio

## 1. Stack
React 18 + TypeScript + Vite, Tailwind CSS · **GSAP** (ScrollTrigger, Flip, DrawSVG, SplitText — plugins free since 3.13, verify licence at install) + `@gsap/react` · **Lenis** · **three** (preloader only, lazy chunk) · React Router v6 · React Hook Form + Zod · Motion only for tiny UI transitions (drawer, toasts).

## 2. Services
Contact: Formspree / EmailJS / serverless fn. Counters: Supabase RPC (atomic increment; like once per browser via `localStorage` + server rate-limit; visit once per session). Analytics optional (Plausible/Vercel).

## 3. Folder structure
```
src/
├─ main.tsx  App.tsx
├─ routes/        Home.tsx  ProjectDetail.tsx   (later: JourneyDetail.tsx)
├─ components/
│  ├─ preloader/  Preloader.tsx  PreloaderFallback.tsx  logoScene.ts  openSequence.ts
│  ├─ layout/     Navbar.tsx  Footer.tsx  ScrollToTop.tsx  AudioToggle.tsx
│  ├─ ui/         Button.tsx  Pill.tsx  SectionHeading.tsx  CategoryTabs.tsx  StatCounter.tsx
│  └─ sections/
│     ├─ Hero/     Hero.tsx  useHeroIntro.ts
│     ├─ About/    About.tsx  useScrubText.ts
│     ├─ Journey/  Journey.tsx  JourneyTrace.tsx  JourneyNode.tsx  JourneyCard.tsx  buildStairPath.ts
│     ├─ Projects/ Projects.tsx  DeckSpread.tsx  ProjectGrid.tsx  ProjectCard.tsx  useProjectFilter.ts
│     ├─ Certificates/ Certificates.tsx  CertSlider.tsx  CertCard.tsx  CertCaption.tsx  horizontalLoop.ts
│     └─ Contact/  Contact.tsx  ContactForm.tsx
├─ hooks/      useLenis  useScrollSpy  useReducedMotion  useCounter  useIntro  useAudio
├─ animations/ easings.ts  scrubText.ts  flipFilter.ts
├─ data/       journey.ts  projects.ts  certificates.ts  socials.ts  skills.ts
├─ lib/        api.ts  webgl.ts (support check)  constants.ts
├─ types/      journey.ts  project.ts   // category: 'core-iot' | 'tech' | 'analytical'
├─ context/    IntroContext.tsx  AudioContext.tsx
└─ styles/     globals.css
public/  audio/ (track added later)  avatar.webp  og-image  robots.txt  sitemap.xml
```

## 4. Preloader — production notes on your prototype
Your prototype logic (rounded 3-part path, `TubeGeometry` + `setDrawRange`, bloom, tracer light, camera sweep, glow pulse) is kept. Changes needed:
1. **Install, don't CDN:** `three` via npm, import only what's used (`EffectComposer`, `RenderPass`, `UnrealBloomPass`); load with `import()` so it's a separate chunk. Start the import at app boot (+ `modulepreload`) so it overlaps with other loading. CSS-only ghost logo shows until it's ready; if the chunk isn't ready in ~2.5 s, skip intro.
2. **Stop the loop and clean up:** your `requestAnimationFrame` never ends. After Open completes → cancel RAF, `dispose()` geometries/materials/composer/renderer, remove canvas. Otherwise bloom keeps rendering behind the site.
3. **Module API:** `createLogoScene(container) → { ready, playTrace(): Promise<void>, getLogoGroup(), dispose() }`. React `Preloader` only orchestrates; the scene is plain TS.
4. **Allocation/perf:** hoist per-frame `new THREE.Vector3` (camera start/end), cap pixel ratio at 1.5 on mobile, pause on `visibilitychange`.
5. **Colour output:** with `EffectComposer`, add an `OutputPass` (r160+) to get correct tone-mapping/sRGB; compare with your current look and keep whichever you prefer.
6. **Handoff to navbar:** WebGL object can't use Flip. Compute the nav logo's screen rect → unproject to world coords → tween `logoGroup.position/scale` with GSAP while the loader bg fades; navbar logo (SVG/PNG) fades in on arrival. Fallback: crossfade.
7. **Drop** Replay/Enter buttons and mouse parallax in production (dev-only flag for replay).
8. **Fallbacks:** no WebGL / reduced-motion / `sessionStorage.introSeen` → skip or 0.4 s fade.
9. Intro orchestration: `IntroContext.phase = 'trace' | 'open' | 'done'`; `lenis.stop()` + body overflow hidden during intro; on done `lenis.start()` + `ScrollTrigger.refresh()`. Open waits on `fonts.ready` + avatar `decode()`.

## 5. Journey trace
- `buildStairPath(nodeRects, containerRect, radius)` returns the SVG `d`: node centres alternate left/right edge; between nodes → vertical to mid-gap, horizontal across, vertical to next node, corners rounded (quadratic).
- `DrawSVG` on the main path tied to `ScrollTrigger` scrub; ghost path static.
- Node thresholds: precompute each node's length fraction (`path.getTotalLength()` + point search once per layout), compare in `onUpdate` → toggle node state (no per-frame DOM queries).
- Head dot via `getPointAtLength(progress*total)` → `transform`.
- Rebuild on `ResizeObserver`; kill/recreate trigger via `useGSAP` `revertOnUpdate`.
- "Know more" = `<button aria-disabled="true">`, no handler; `href` field in data reserved for later `/journey/:slug`.

## 6. Performance
`useGSAP({scope})` cleanup · one `ScrollTrigger.batch` for project cards · animate transform/opacity/clip-path only · WebP avatar with alpha, preloaded, explicit size · lazy images below fold · fonts `swap` + preload 1–2 weights · lazy route for `ProjectDetail` · initial JS target < 250 KB gz (three chunk excluded, loaded only on first visit) · audio never preloaded (`preload="none"`, loads on first toggle) · Lighthouse CI, measured with intro on and off.

## 7. Music
`AudioProvider` with a single `<audio loop preload="none">`; muted/stopped by default; first click starts it; state saved in `localStorage`; fades volume 0↔0.6 over 400 ms (GSAP); if `src` missing, toggle stays visible but disabled with "Track coming soon". Pause on tab hidden.

## 8. Accessibility
Skip link, focus rings, `aria-live` for form status, ARIA tabs for project categories, preloader `role="status"` + skip control, Journey content readable without animation (cards in DOM order), contrast checks on gradient text.

## 9. Build order
1. Tokens + shell (Navbar/Footer/Lenis) → 2. Preloader module + intro orchestration → 3. Hero + avatar → 4. About → 5. Journey trace → 6. Projects (tabs/Flip/cards/detail) → 7. Contact + backend → 8. Footer counters + music → 9. Perf/a11y pass.

## 10. Data types (from the content pack)
```ts
type Category = 'core-iot' | 'tech' | 'analytical' | 'also-built';
interface Project {
  slug: string; title: string; category: Category; oneLiner: string;
  role: 'Author' | 'Contributor'; status: 'Shipped' | 'Ongoing' | 'Learning' | 'TBD';
  outcome?: string; stack: string[]; repoUrl?: string; liveUrl?: string;
  cover?: string; media?: string[]; featured: boolean;
}
interface JourneyItem {
  id: string; period: string; title: string; summary: string;
  tags?: string[]; detailHref?: string; // later: /journey/:slug
}
```

## 11. Projects — auto-advancing infinite carousel (v3.3 owner redesign,
replacing the deck→spread Flip)
- One card in view; autoplay advances one slide every ~3 s (HOLD_MS);
  seamless loop via cloned edge slides + snap-back on transitionend.
- Manual controls: prev/next buttons, keyboard arrows (carousel focus),
  touch swipe (pointer events, horizontal-intent threshold). A manual action
  pauses autoplay and restarts its timer (resumes after HOLD + SLIDE ms).
- Tabs (All · Core/IoT · Tech · Analytical) filter the card set; switching
  tabs resets to the first card of the filtered set.
- No pin, no ScrollTrigger, no Flip in this section anymore (Flip import
  removed) — the Projects/Certificates overlap bug is structurally gone.
- Reduced motion: no autoplay; arrows jump instantly (transition: none).
- Category accents: `--color-cat-core` (#4fc3f7 cyan-blue),
  `--color-cat-tech` (#ffd54f amber), `--color-cat-analytical` (brand green);
  cards read them via `--cat-accent` (badge, hover border). 'Also built'
  cards stay neutral.

## 12. Certificates slider
- GSAP's official `horizontalLoop` helper pattern ported to TS (`horizontalLoop.ts`), + `Draggable` (+ Inertia) for drag; `loop.next()/previous()` for arrows/autoplay; `onChange(el, i)` drives `CertCaption`.
- Active styling computed on loop update only while the section is visible (ScrollTrigger `onToggle`), paused on `visibilitychange`.
- Caption swap: small timeline (old out `yPercent -40`, new in from `+40`), `aria-live="polite"`.
- Mobile/reduced-motion: CSS `scroll-snap-type:x mandatory`, caption via IntersectionObserver.

## 13. Updated types
```ts
interface Project { /* see §10 */ githubUrl?: string; // present → "GitHub" button, else "Know more" (inert)
  period?: string; chips: { role: string; status: string; outcome?: string }; }
interface Certificate { id: string; title: string; issuer: string; date: string;
  type: 'Certificate' | 'Achievement'; image?: string; credentialUrl?: string; }
```
