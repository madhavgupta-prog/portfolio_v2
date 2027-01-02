# PROGRESS — MG Portfolio

> Updated at the end of every phase (see rule in CLAUDE.md). A new session should
> resume from this file, then verify against the code (`git log --oneline`, `git status`).

## Phases

| Phase | Status | Notes |
|---|---|---|
| 1. Scaffold, tokens, Lenis+ScrollTrigger, shells, route skeleton | ✅ done (commit `efb65f4`, `4168f7c`) | Vite + React 19 + TS 5.9 strict + Tailwind v4 CSS-first + GSAP/@gsap/react + Lenis. `public/logo.svg` + `favicon.svg` from prototype M/G geometry. |
| Hero wordmark | ✅ done (commit `3a53a60`) | `<h1>` name replaced by `/madhav-wordmark.png` (PNG added by owner) with text fallback if missing. |
| 2. Preloader + intro orchestration | ✅ done (this commit) | See "Phase 2 notes" below. |
| 3. Hero + avatar | ✅ done + fix-pass | Layered hero (glow blobs → wordmark → avatar overlap → roles → CTAs → social rail), intro-linked stagger (full after intro / 0.6 s short if skipped/seen), ambient blobs + breathing glow (paused off-screen), scrubbed scroll depth, icon social rail with hover labels, navbar sliding active pill, avatar bottom-anchored with soft fade mask, role lines flanking mid-body. |
| 4. About | ✅ done (this commit) | Scrub-highlight paragraph (word-by-word, gradient highlights, sr-only full text), stat chips with 250+ count-up, 8 skill groups as batched-reveal chips, "Beyond code" strip. |
| 5. Journey trace (10 nodes) | ✅ done (this commit) | Staircase SVG between alternating edges, scrubbed draw, mint head dot, node pulses + card reveals, ghost path, resize/font rebuild, reduced-motion static, inert "Know more". |
| 6. Projects (deck→spread, 4 tabs, "Also built" row) | ✅ done (this commit) | Option A deck→spread pin Flip, ARIA tabs + sliding gradient pill, filter Flip, placeholder covers, button rule, hover effects, mobile list + batch reveal. |
| 7. Certificates slider | ✅ done (this commit) | Endless conveyor: constant-speed infinite loop (2 copies, modulo wrap), captions on-card, no interaction, off-screen/tab-hidden pause, reduced-motion static grid, sr-only list. |
| 8. Contact + backend | ✅ form done (commit `fbf8629`); backend STUBBED — open question | RHF+Zod validated form (name/email/message), full state machine, socials, no phone. |
| 9. Footer counters + music | ✅ done (this commit) | Counters were REMOVED in the v3.3 pass (owner decision). Music toggle now built: floating bottom-left, muted by default, click-to-play, coming-soon state without a track file. |
| Redesign pass (owner, this pass) | ✅ done (commit `c2478bd`) | Projects carousel replaces deck→spread; Tech rename; project list changes; Journey smoothing; category accents; Contact theme shift; footer simplified. |
| 10. Perf/a11y pass | ✅ done (this commit) — FINAL PHASE | Self-hosted fonts, lazy Contact chunk, cert images recompressed 1.65 MB → 178 KB, axe-clean both themes, full keyboard/SR/contrast/reduced-motion sweep. Launch-ready pending content TBDs (see Known issues). |

## Phase 5 notes
- `src/data/journey.ts` — `JourneyItem` type + the 10 nodes from Content §4,
  texts verbatim (`detailHref` reserved, unused).
- `src/components/sections/Journey/` — `buildStairPath.ts` (stair/snake `d`
  with quadratic corners), `JourneyNode.tsx` (ring+dot, card inset toward the
  inside), `JourneyCard.tsx` (mono period, title, summary, inert `aria-disabled`
  "Know more →" with "Coming soon" tooltip), `Journey.tsx` (SVG in pixel-space
  viewBox, ghost path 8%, gradient stroke drawn by scrubbed ScrollTrigger,
  head dot via `getPointAtLength`, per-layout node length fractions compared
  in `onUpdate`, ResizeObserver + `fonts.ready` rebuilds with
  `ScrollTrigger.refresh()`, end-state safety trigger, reduced-motion = fully
  static/lit, cards readable in DOM order without JS).
- GSAP plugins note: SplitText/DrawSVG/Flip are free since 3.13 — for
  char/line splits later prefer the official SplitText (verify licence at
  install). Journey's draw uses dasharray (no plugin needed).

## Phase 4 notes
- `src/components/sections/About/About.tsx` — Content §2 paragraph verbatim
  (bold runs = gradient highlight words), word spans with ScrollTrigger scrub;
  stats (250+ count-up on enter); skills from Content §3 as 8 grouped chip
  rows (ScrollTrigger.batch reveal); "Beyond code" pill strip. Reduced motion =
  full-brightness text, no scrub, no hidden chips. No phone/CGPA/LTE anywhere.
- `scripts/recompress-avatar.mjs` + sharp (devDependency) — avatar.webp is now
  **111 KB** (was 498 KB), same 895×1120 px and alpha; original archived at
  `design-src/avatar-original.webp` (not in public/).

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

- Only 4 project tabs: All · Core/IoT · Tech · Analytical ("Technical" renamed "Tech" in the v3.3 pass).
- "Also built" = compact row of small cards below the carousel (not a tab, not in the loop).
- BLE Environmental Monitoring removed as a Projects card (v3.3) — lives in the future IIT Ropar Journey detail page instead.
- Visit/like counters REMOVED from the Footer (v3.3 owner decision); the Supabase counter open question is moot.

## Redesign pass (owner, v3.3 — this commit)

### 1. Projects carousel (replaces deck→spread Flip + pin)
- `Projects.tsx` rewritten: continuous auto-advancing infinite carousel — one card in view, ~3 s hold (`HOLD_MS`), then a 700 ms slide to the next; seamless wrap via cloned edge slides + snap-back on `transitionend`.
- Manual control: prev/next buttons, keyboard arrows (carousel focus), touch swipe (pointer events, pointerType 'touch', 48 px / 1.5× horizontal-intent threshold, `touch-action: pan-y`). A manual action pauses autoplay and restarts the timer (resumes after HOLD+SLIDE).
- Autoplay pauses off-screen (IntersectionObserver, threshold 0.4) — same perf rule as the Certificates conveyor.
- Tabs filter the card set; switching tabs resets to the first card of the filtered set (derived-adjustment during render, no effect).
- No pin, no Flip, no ScrollTrigger in this section — the Projects/Certificates overlap bug is structurally gone.
- Reduced motion: no autoplay, arrows jump instantly.
- A11y: ARIA carousel pattern (group/slide roledescriptions, sr-only live slide status), off-screen slides `inert` + `aria-hidden`.
- Verified headlessly: autoplay advance, manual next/prev, wrap-around, tab reset, touch swipe, 1440 + 390 widths, 0 console errors.

### 2. Category rename + project list changes
- "Technical" → "Tech" everywhere (tab label, `Category` type value is now `'tech'`, CAT_LABEL, docs).
- BLE Environmental Monitoring entry deleted from `src/data/projects.ts`.
- BreathGuard: `extraChips: ['Team project']` (same chip row as role/outcome).
- Control Smart Devices: `extraChips: ['Open-source contribution']`, role already Contributor.
- AI Engineer Journey: one-liner re-phrased as an active learning path ("Actively tracking and building along a self-directed AI engineering path…"), role chip = "Learning initiative". Nothing invented.
- New Also-built card: OptiMilk Colorimeter (core-iot category, neutral accent in the row) — absorbance via TCS RGB sensor, facts as given.
- Also-built visibility bug: the old deck/pin mechanics were clipping it; with the pin gone the row renders normally (verified 3 cards, full height, at 1440 and 390).

### 3. Journey smoothness (root cause found + fixed)
- Root cause: the scrub handler ran a **300-step `getPointAtLength` walk on every scroll frame** — that burst of path sampling blew the frame budget on scroll ticks, so the trail advanced in visible steps. `scrub: 0.6` also gave little smoothing.
- Fix: a **720-sample y→length lookup table** built once per layout (the stair path is monotone in y); the per-frame handler is now a **binary search** (O(log n), zero `getPointAtLength` calls except the single head-dot lookup). Scrub smoothing raised 0.6 → 1.
- Result: trail head glides continuously; reveal order/one-per-band behaviour unchanged.

### 4. Load-time investigation (findings for Phase 10)
- Current initial JS: **191.9 KB gz** (budget 250 ✓) + CSS 7.5 KB gz. Three.js stays a separate lazy chunk: `logoScene-*.js` 144.4 KB gz, imported only inside the Preloader effect — nothing to defer further there.
- No chunk is eagerly loaded that shouldn't be: `npm run build` shows exactly two JS chunks; RHF+Zod (~42 KB) is the biggest slice and could move to a lazy Contact chunk in Phase 10 (saves ~20 KB gz from the initial bundle).
- The "feels heavy" perception is most likely the **intro gating**: fonts.googleapis stylesheet is render-blocking and `openSequence` waits for `fonts.ready` + wordmark/avatar decode before opening. Self-hosting fonts (fontsource) with `font-display: swap` + preloading only 2–3 files would cut the wait meaningfully. Logged for Phase 10; no obvious wrong chunk found.

### 5. Category accent theming
- Tokens in `globals.css` `@theme`: `--color-cat-core: #4fc3f7` (cyan-blue), `--color-cat-tech: #ffd54f` (warm amber), `--color-cat-analytical: var(--color-brand-green)` (unchanged brand green).
- `ProjectCard` sets `--cat-accent` per category via an explicit map (id 'core-iot' → token 'core'); badge colour, hover border use `var(--cat-accent, …)` with brand fallback. 'Also built' cards stay neutral.
- Verified: Core badge renders cyan-blue, Tech amber, Analytical green.

### 6. Contact scroll theme shift (dark → white)
- Scrubbed GSAP tween (start `top 80%`, end `top 30%`, scrub 0.6, reverses on scroll back) tweens section-level CSS custom properties `--ct-bg/--ct-surface/--ct-text/--ct-text-muted/--ct-line` from the dark palette to a white palette (#f6faf8 bg, #fff surface, #0b1f1a text, #47645c muted, dark-tinted line).
- Section, form card, inputs, labels and social links read the vars with dark-theme fallbacks, so the whole section (and only it) transitions smoothly.
- Contrast: dark state unchanged (#040b0a bg / #F2F7F5 text ✓); white state #0b1f1a on #f6faf8 ≈ 14.8:1 and #47645c on #f6faf8 ≈ 5.9:1 (AA ✓).
- Reduced motion: stays dark (consistent with the rest of the site — the white state is an arrival effect, and a reduced-motion user shouldn't get a theme they never see arrive), no flicker.
- Verified headlessly: bg tweens rgb(4,11,10) → mid-transition grey-green → rgb(246,250,248) at the three scroll points.

### 7. Footer simplification
- `Footer.tsx` rewritten: tagline + social links + © only. All counter logic (localStorage visits/likes, like button) removed; no name text. Docs updated (the Supabase counter open question is removed as moot).

## Phase 9 notes (music toggle + polish — this commit)
- **Discovery:** despite earlier PROGRESS notes implying a music toggle existed, there was no `AudioToggle`/`AudioContext` in the code — it had to be built this phase.
- `src/components/layout/AudioToggle.tsx` (mounted in `App.tsx`, floating bottom-left, `z-40` — mirrors the bottom-right ScrollToTop):
  - Single `Audio(TRACK_SRC)`, `loop`, `preload: 'none'` (never downloaded until first play), created lazily on first click — no autoplay ever.
  - **Track-probe fix:** a HEAD fetch checks `/audio/track.mp3`; because a missing file can return a 200 SPA-fallback (HTML), the probe requires a `content-type: audio/*` response before enabling. Without a track the button is disabled, shows a slashed-note icon + "COMING SOON" label, `aria-label="Music track coming soon"`, and clicking does nothing (no errors, no broken UI).
  - Click-to-play: volume fades 0 → 0.6 over 400 ms (rAF); next click fades out and pauses. `aria-pressed` + `aria-label` update with state ("Play music" / "Mute music"); playing state shows animated equaliser bars (`@keyframes eq` in globals.css, animation-duration collapsed under reduced-motion).
  - Choice remembered in `localStorage['audio-pref']`; pauses on tab hidden, resumes on visible.
  - Note: the stored preference is not auto-restored on load (browsers require a gesture before audio anyway); the first click starts it.
- **Positioning with the new minimal footer:** bottom-left keeps it clear of the bottom-right ScrollToTop and out of the footer's flow; verified in the white Contact theme (dark pill reads fine on white) and over the footer.
- **Regression pass (headless screenshots, 1440 + 390):** Hero Resume → `/resume.pdf` ✓; About vertical gutter word clear of chips ✓; Journey ordered reveals + bending trail + head dot ✓ (no regression from the lookup-table rewrite); Certificates image-only cards with real images ✓; Projects accents ✓, no dead deck/Flip CSS anywhere ✓; Contact theme shift doesn't conflict with the floating controls ✓; 0 console errors.
- Initial JS after Phase 9: **192.8 KB gz** (+0.9 for the toggle; budget 250 ✓).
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

## Fix-pass (owner, post-Phase 5)
- **About:** giant translucent vertical "ABOUT" word; paragraph replaced with the
  owner's short version (highlights: Madhav, Instrumentation & Control
  Engineering, Constantly learning, constantly improving, actionable outcomes);
  stat chips + count-up removed; AI/LLM chips now RAG · Ollama · Groq ·
  learning more… (soft/italic).
- **Intro:** settled face-on MG ≈ 35% viewport height (CAM_END z 10.4), softer
  camera start (2.0,-1.1,4.6), visible Skip button removed (Esc/click remain).
- **Journey:** 7 nodes (PV Array, FairShare, AI Engineer Journey removed), new
  big heading "Let's begin the journey" (gradient "journey"), shortened texts,
  opaque cards with uniform gaps, one continuous path behind cards with gap
  steps + side stubs (mobile: left rail + stubs), no rings/dots, travelling
  glow strip oriented along the path tangent replaces the head dot.
- **Tab-switch reload investigation:** no reload/navigation after hidden→visible
  on dev AND `vite preview` (frame-navigated + load-event assertions);
  sessionStorage flag written on finish and on all skip paths; no
  location.reload/visibilitychange/pageshow reload logic in src. Root cause of
  what the owner saw is environmental: Vite dev-server restarts and Edge's
  sleeping-tabs discarding reload the page by themselves.

## Phase 8 notes
- **Contact** (`Contact.tsx` + `ContactForm.tsx`): React Hook Form + Zod
  (name ≥2, valid email, message ≥10), inline errors, `mode: 'onChange'` so
  the submit button enables the moment the form is valid (disabled while
  invalid or submitting), states idle → submitting (spinner) → success
  (message + form cleared) → error (retry message); `aria-live` status.
  Layout: big gradient heading "Get in touch", left column intro + socials
  (hero-rail icon style, 5 links, NO phone), right column form card.
  **SUBMIT HANDLER IS A STUB** — TRD §2 lists Formspree/EmailJS/serverless
  without a confirmed choice; payload is logged and success simulated.
  → OPEN QUESTION: pick and wire the real backend.
- **Footer** (`Footer.tsx`): socials (text links), closing line, visit + like
  counters and © line. **COUNTERS ARE STUBBED** — localStorage only
  (visit once per sessionStorage, like once per browser); NOT persisted
  server-side. TRD §2's Supabase (atomic RPC) is not wired.
  → OPEN QUESTION: wire Supabase or another backend in Phase 10.
- Scroll-to-top: already global (bottom-right, from Phase 1) — untouched.
- Music toggle: existing muted-by-default "track coming soon" toggle kept
  as-is (its final position is still open — see questions).
- Initial JS **201.2 KB gz** (RHF + Zod + resolvers added ~42 KB; budget 250).

## Phase 7 notes

**Owner follow-ups (Phase 7 answers):** certificate cards show IMAGE ONLY —
all on-card text (title/issuer/date/TBD) removed; certificate info lives in
the sr-only list. RAG Chatbot + MATLAB Onramp keep gradient placeholders (no
files, per owner). `IIT Ropar.png` and `Portenta_kit.png` kept as future
assets; `ICAT.png` deleted. SQL issuer/date question withdrawn.
- `src/data/certificates.ts` — `Certificate` type + 6 entries from Content §6
  (owner-corrected: "Certificate of Participation, Frontend Design'thon"; SQL
  issuer/date = TBD). **Image wiring uses the owner's real filenames** in
  `public/certificates/` (Github_Actions.png, Design_thon.png, Git.png,
  SQL_Hackerank.png); RAG Chatbot + MATLAB have no files yet → gradient
  placeholders. `credentialUrl` unset (later phase). IIT Ropar / ICAT /
  Portenta_kit images are photos, not wired to cards.
- `CertCard.tsx` / `Certificates.tsx` — 4:3 cards, caption on-card; GSAP
  fromTo x: 0 → −(scrollWidth/2), repeat −1, 42 px/s, ease none; no
  hover/focus/drag/arrows; IntersectionObserver + visibilitychange pause
  (resume in place); duplicated set aria-hidden + sr-only static list;
  reduced-motion = static 3-col grid. Measured constant 43.6 px/s, seam at
  exactly half width.
- **Post-Phase-7 layout fix:** the Projects pin spacer was computed while the
  grid was decked, so after the spread the real grid height overflowed into
  Certificates. Fixed by locking the grid to its measured *spread* height
  during the deck and unlocking when the spread completes (+ not re-decking
  on refresh after spread).

## Phase 6 notes
- `src/data/projects.ts` — `Project` (TRD §13) + 8 featured + 2 also-built,
  facts verbatim from Content §5. **No dates on cards** (status chip only);
  "LTE Cat.4" only; PV = "Team project"; FairShare stack
  "React, TypeScript → MERN, OAuth"; Portfolio v1 = inert Know more (TBD URLs).
- `ProjectCard.tsx` — name-only cover (initials, gradient bg, hover scale),
  category + status badges, one-liner, role/outcome chips, ≤4 stack tags +n,
  GitHub (new tab) / inert Know more; hover = border sweep (rotating conic,
  `@property --sweep`), View chip slides up.
- `Projects.tsx` — heading "Selected work" (gradient "work"); ARIA tabs
  (roving tabindex, arrows/Home/End) with sliding gradient pill, disabled
  until spread; deck (`is-deck` CSS, per-index offset/rotate) → pinned scrub
  Flip (absolute+scale, stagger .6) via `gsap.matchMedia` ≥769px; on spread
  complete the Flip is killed + inline props cleared so cards return to grid
  flow (grid-height-collapse fix); filter Flip only after spread
  (`prevCardsRef`); mobile = no pin, ScrollTrigger.batch reveal; reduced
  motion = static grid. Also-built = compact 2-card row below the grid.
- Initial JS **157.9 KB gz** (Flip added ~15 KB; budget 250). Three still
  separate (144 KB gz).

## Fix-pass 2 (owner, post-Phase 5)
- **Hero CTA:** "Work Together" replaced by **Resume** → `/resume.pdf`
  (owner places the PDF), `target=_blank rel=noopener noreferrer`, primary
  filled style; "Projects" stays second. `Button` gained an `external` prop.
- **About:** giant vertical "ABOUT" moved to the far-left gutter, outside the
  content column (content gets `lg:pl-40`); hidden below 1024px; verified no
  chip/text overlap at 1440/1024.
- **Journey trail:** rotated-rectangle strip replaced by a **bending trail** —
  two extra strokes on the same `d` (wide blurred glow under a thin gradient
  stroke) sliding a ~100px dash window via `stroke-dashoffset`, so it bends at
  the rounded corners; small bright head dot at the leading end; tangent
  rotation removed. Drawn path stays lit behind the trail.
- **Journey reveal pacing:** root cause of pair-reveals was length-linear
  scrub (long horizontal steps consume length fast). Fixed by Y-mapping: the
  trail head = the furthest path point at/above a fixed 60%-viewport line, so
  horizontal steps happen quickly inside the gaps and cards reveal strictly
  one per scroll band. Step-scroll test (40px steps): every reveal delta = 1,
  order 1→7, end state deterministic (trail parked at path end, all 7 lit).

## Known issues / TODOs

- **FIXED in the fix-pass:** the logo→navbar handoff is now a true unprojection
  onto the logo plane (`logoScene.screenToWorldOnPlane`), the open phase keeps
  the canvas opaque while the logo flies (bg fades first), `finish()` fires only
  after the flight so the canvas isn't unmounted mid-tween, and the root cause
  of the "flat bar" was `CAM_END = Vector3(0, 5.2)` (Z defaulted to 0 → camera
  looked straight down); now `(0, 0, 5.2)` face-on.
- `public/avatar.webp` is the owner's real cut-out but is 498 KB — over the
  <200 KB spec (Design §3). Needs recompression (≥2000 px tall, alpha WebP).
- `public/audio/` is empty; music toggle shows "Track coming soon" (Phase 9 toggle handles this state gracefully).
- **Music toggle (Phase 9, built):** floating bottom-left (`AudioToggle.tsx`), muted by default, never autoplays; first click starts `/audio/track.mp3` if present (HEAD probe requires `content-type: audio/*` — a 200 HTML SPA-fallback counts as missing), 400 ms volume fade 0↔0.6, choice in `localStorage['audio-pref']`, pauses on tab hidden. No file → disabled slashed-note button, "Coming soon" label, no errors.
- Contact submit handler is still a STUB (backend choice open).

## Phase 10 notes (final perf + a11y pass — this commit)

### Performance
- **Fonts self-hosted** (was the render-blocking Google Fonts stylesheet): Sora 600/700/800, Inter 400/500/600, JetBrains Mono 400/500 — latin-subset woff2 from @fontsource, copied to `public/fonts/` (~156 KB raw, cached same-origin). `@font-face` with `font-display: swap` inline in `index.html`; Sora 700 + Inter 400 preloaded (hero/navbar critical weights). Google Fonts request + two preconnects gone. Note: preload URLs must match the real filenames (which include `-latin-`) or the preload is wasted.
- **Contact lazy chunk:** `Home.tsx` now `lazy()`-imports Contact (RHF + Zod + resolvers, **42.4 KB gz**). Initial JS: **192.8 → 150.5 KB gz** (budget 250 ✓).
- **Certificate images recompressed:** four PNGs (2,000 px wide, ~445 KB each, 1.65 MB total, each loaded twice by the conveyor's duplicate set) → 760 px WebP (2× the ~380 px render), quality-stepped ≤80 KB: **1.65 MB → 178 KB total**. References updated to `.webp`. Script kept: `scripts/recompress-certs.mjs` (run `npm i -D sharp` first, then `node scripts/recompress-certs.mjs`; remove sharp after).
- **Chunk graph confirmed:** index (150.5 KB gz) + Contact (42.4, lazy) + logoScene (144.4, lazy, preloader-only). GSAP plugins per-section: ScrollTrigger only where used; Flip/Draggable/Inertia/DrawSVG **not imported anywhere** (carousel = CSS transforms; conveyor = fromTo).
- **Three.js disposal verified** (full dispose after intro; chunk only fetched when intro eligible; 2.5 s timeout fallback intact).
- **Music-toggle probe:** HEAD → ranged GET (`bytes=0-0`) so a missing file shows as a cancelled 1-byte request instead of an `ERR_ABORTED` console entry.
- Final: initial JS **150.5 KB gz** · CSS 7.7 · Contact 42.4 (lazy) · three 144.4 (lazy) · certs 178 KB + avatar 111 KB + fonts ~156 KB raw · **0 third-party requests**.

### Accessibility
- **axe-core: 0 violations** — full page (dark) and Contact (white theme). Fixed:
  - Duplicate `<nav>` landmark (hero social rail) → `role="group"` + aria-label.
  - Spurious `h3`s (About skill-group labels, "Beyond code", Certificates sr-only heading) → `<p aria-hidden>` + `aria-label` on lists. Heading order now strictly h1 → h2 → h3.
- **Pre-reveal opacity** 0 → **0.45** (About chips, Contact elements, Journey cards): content never fully invisible before its trigger fires; About un-lit words 0.2 → 0.45 (≈4.6:1, AA).
- **Keyboard:** full Tab pass — skip link → nav → hero CTAs/socials → Journey inert "Know more" (`aria-disabled`, focusable, tooltip) → carousel tabs/arrows (clones + off-screen slides `inert`) → inert Know-more → music toggle → scroll-to-top → form. Visible focus everywhere, no traps.
- **Contrast (computed):** body 14.9:1 · muted 7.4:1 · Core blue badge 9.1:1 · Tech amber 11.3:1 · Analytical green 8.6:1 (all AA) · white theme 14.8:1 / 5.9:1 · floating controls readable on both themes.
- **Reduced motion (verified in a `reducedMotion: reduce` context):** preloader → CSS fallback, hero static, About no scrub, Journey static/lit, carousel no autoplay, conveyor static grid, Contact stays dark, music bars static.
- Landmarks/semantics: one h1, header/nav/main/footer present, Certificates sr-only list + carousel `aria-live` + form `aria-live` intact; decorative imagery `aria-hidden`/empty alt; meaningful alt on avatar/wordmark/cert images.

### Launch readiness
**Launch-ready pending owner content:** music track file (`/audio/track.mp3`), `resume.pdf` in public/, certificate images for RAG Chatbot + MATLAB (placeholders), OptiMilk real cover, real contact-form backend (stub), certificate credential URLs. Everything else shipped.
- **Fixed (post-Phase 9, commit `018a9b4`):** the Vercel build failed with `EBADPLATFORM` on `@img/sharp-win32-x64` — that Windows-only binary had been added as a *direct* devDependency during the avatar recompression fix-pass (sharp itself was also a devDependency, used only by the one-off `scripts/recompress-avatar.mjs`, never by the app or the Vite build). Both were removed and the lockfile regenerated from scratch, so npm now resolves platform binaries per-OS at install time. Deploy should now pass on Linux.
- **Removed (v3.3):** the Footer visit/like counters and the Supabase-wiring open question — counters are no longer part of the product.
