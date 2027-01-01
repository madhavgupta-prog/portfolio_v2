# Design Structure v3 — MG Portfolio

[C] = from your files · [A] = my suggestion

## 1. Tokens
| Token | Value |
|---|---|
| `--bg` | `#040B0A` [A] |
| `--bg-preload` | `#132C2F` [C] |
| `--surface` | `#0A1614` [A] |
| `--line` | `rgba(255,255,255,.08)` |
| `--brand-teal` / `--brand-green` | `#3DB9AC` / `#41DF97` [C, logo PNG] |
| 3D tube gradient | `#1F8291` → `#52EB9C` [C, prototype] |
| `--brand-mint` (flash/head) | `#B8FFE4` [C] |
| `--text` / `--text-muted` | `#F2F7F5` / `#9DB3AD` [A] |
Fonts [A]: Sora (display), Inter (body), JetBrains Mono (labels/tags). Pill buttons, 16–20px card radius, green low-alpha glows.

## 2. Preloader (Three.js, from your prototype)
Phases (your timings [C]):
| Time | Action |
|---|---|
| 0–2.4 s | One continuous tube trace: **0–46% M**, **46–62% tip glides back to centre junction**, **62–100% G**; glowing white-mint head + point light; camera sweeps (3.1,-1.7,3.8) → (0,0,5.2) |
| 2.4–3.5 s | Glow pulse: bloom 0.25 → peak ≈1.2 → settles, emissive rises then eases |
| 3.5–4.7 s | **Open**: logo group scales down and travels to the navbar logo slot, loader bg fades/curtain parts, hero staggers in |
Hero stagger: name chars mask-rise → avatar rise+fade (green glow pulse) → role lines → CTAs → social rail → nav items.
Rules: once per session, Esc/click to skip (**no visible skip button** — owner fix-pass), Lenis stopped while running, waits for fonts + avatar decode before Open, reduced-motion/no-WebGL → 0.4 s fade (CSS ghost logo). Camera sweep start softened ((2.0,-1.1,4.6)); settled face-on MG ≈ **35% of viewport height** (owner fix-pass; was ~70%).

## 3. Hero & avatar
Layers: dark gradient + green glow → giant name → **avatar cut-out (transparent WebP)** → roles/CTAs/social rail. Avatar: 4:5, head-to-chest bleeding off bottom, ≥2000 px tall, <200 KB.


**Hero motion** (beyond the intro stagger):
- *Ambient:* soft teal/green glow blobs behind the avatar drift slowly (14–20 s loops, `sine.inOut`, transform only); glow behind the avatar gently breathes (opacity .6→.9, ~5 s).
- *Scroll depth:* over the first viewport, giant name, avatar and role lines move at slightly different rates (scrubbed `y`), so the avatar appears to separate from the text.
- *Hover:* CTAs swap fill (gradient ↔ outline/white) in .3 s; social-rail icons nudge +4px and brighten; navbar active pill slides between items.
- No mouse-follow/parallax effects. Everything is transform/opacity, paused when the hero is off-screen; reduced-motion = static.

## 4. Journey — stair timeline with scroll trace (7 nodes, see 04-Content) [owner fix-pass]
- **Heading:** one big heading "Let's begin the journey" ("journey" in the brand gradient), no mono kicker.
- **Path:** one continuous unbroken SVG path with rounded corners (same feel as the logo), rendered BEHIND the cards. Node *i* sits on the **left edge** (even) or **right edge** (odd). Between nodes the line drops half the gap, **steps across** to the opposite edge, drops again — a staircase/snake. Horizontal steps happen inside the gaps between cards, never across a card; short stubs connect the line to each card's side. Mobile: vertical rail down the left with stubs into the cards.
- **Cards:** opaque solid background (path never shows through), identical vertical gap (64px desktop / 48px mobile), consistent min-height, no collisions at 1440/1024/390. **No stationary rings/dots.**
- **Head:** a travelling STRIP (≈90px glowing gradient segment, round ends, transparent tail → bright mint head) oriented along the path tangent, moving with the scrub. Cards reveal when it passes their vertical centre.
- **Draw:** `ScrollTrigger` scrub (start `top 70%`, end `bottom 60%`, scrub .6) drives `DrawSVG` 0→100%. A faint ghost path (8%) shows the full route.
- **Head:** glowing mint dot at the drawn tip (`getPointAtLength`), soft blur glow, gradient stroke teal→green.
- **Nodes:** ring + dot; when the tip passes a node's length-fraction → ring scales 1→1.25→1, glow pulse, card reveals (`y 30→0`, opacity, clip-path).
- **Card:** period (mono label), title, 2–3 line summary, tag pills, **"Know more →" button** (rendered, `aria-disabled`, no action, "coming soon" tooltip).
- **Mobile:** line on the left, nodes stacked, cards on the right, same draw.
- Path is rebuilt from measured node positions on resize (`ResizeObserver` → `ScrollTrigger.refresh`).
- Reduced motion: full path shown static, cards visible.

## 5. Projects — auto-advancing infinite carousel (v3.3 owner redesign)
**Desktop (≥769px, motion allowed) AND mobile — same mechanics:**
1. Cards sit in a **continuous auto-advancing carousel**: one card in view,
   holding ~3 s, then smoothly sliding to the next; the sequence loops forever
   (seamless via cloned edge slides).
2. **User control:** prev/next arrow buttons, keyboard arrows (when the
   carousel has focus) and touch swipe move manually; a manual action
   **resets the autoplay timer**, which resumes after the hold period.
3. **Category tabs** (All · Core/IoT · Tech · Analytical) filter which set of
   cards is in the loop; switching tabs restarts the loop on the filtered set.
4. **No pin, no Flip, no scroll-driven height** — the Projects/Certificates
   overlap bug is structurally gone.
5. Hover: cover scale 1.06 + gradient border sweep + "View →" chip (no
   cursor-following effects). Reduced motion: no autoplay, arrows slide
   instantly.
**Card:** cover (name-only placeholder), category badge, title, one-liner,
chips (Role · Status · Outcome · extra chips like "Team project" / "Open-source
contribution"), stack tags, **button: GitHub if repo exists, else Know more
(inert)**.
**Category accent theming (v3.3):** each category has its own accent token
(`--color-cat-core` blue · `--color-cat-tech` amber · `--color-cat-analytical`
brand green) used on that category's cards (badge, border/glow accent, hover);
the rest of the site palette is unchanged. "Also built" cards stay neutral.
**Also built:** compact card row below the carousel (React Media Search,
Portfolio v1, OptiMilk Colorimeter — not in the loop, neutral accent).
Detail route `/projects/:slug` later.

## 5b. Certificates — endless conveyor [owner spec, Phase 7]
- **Continuous horizontal conveyor** (one direction, constant ~42 px/s, no
  deceleration): every card identical size (landscape 4:3), edge-to-edge with a
  small gap, repeating the certificate set forever. **No** centred/active card,
  no scaling, no pause on hover/focus, no drag, no arrows, no click states.
- Title/issuer/date printed directly on each card (no synced caption region).
- Loop: card list duplicated, GSAP `fromTo(x: 0 → −scrollWidth/2)` repeat −1 —
  seam invisible. Pauses only off-screen (IntersectionObserver) and on hidden
  tab, resuming at the same position (perf only).
- A11y: duplicated/looping DOM aria-hidden; one sr-only static list announces
  the certificates once.
- Reduced motion: static grid of all certificates (captions on-card).
- Placeholder cover (gradient + initials) while real images are missing —
  naming: `/certificates/<slugified-title>.png`.

## 6. Other sections
- **About:** giant translucent vertical "ABOUT" word on the left (~7% opacity, outline), scrub-highlighted paragraph (owner wording), skills/tools chips; **no stat chips, no section heading** (owner fix-pass).
- **Get in Touch + Footer:** big gradient heading; two-column (intro + socials | form card). Form: RHF+Zod, inline errors, idle→submitting→success→error states (submit handler stubbed until backend is chosen). On scroll into the section the theme shifts dark → white (scrubbed CSS-var tween; reduced motion stays dark). **Footer: minimal — tagline, social links, © line. Visit/like counters were removed from the product (v3.3).**
- **Music toggle:** floating bottom-left, animated bars when playing, muted by default. Click-to-play `/audio/track.mp3` when present (probe requires an audio content-type); otherwise disabled with a slashed note + "Coming soon". 400 ms volume fade; `localStorage` preference; pauses on tab hidden.
- **Scroll-to-top:** bottom-right.

## 7. Components
Layout: `Navbar`, `Footer`, `ScrollToTop`, `AudioToggle`, `SmoothScrollProvider`
Preloader: `Preloader`, `LogoScene` (Three), `PreloaderFallback`
UI: `Button`, `Pill`, `SectionHeading`, `CategoryTabs`, `StatCounter`
Sections: `Hero`, `About`, `Journey` (`JourneyTrace`, `JourneyNode`, `JourneyCard`), `Projects` (`DeckSpread`, `CategoryTabs`, `ProjectGrid`, `ProjectCard`), `Certificates` (`CertSlider`, `CertCard`, `CertCaption`), `Contact`
Pages: `ProjectDetail`
Dropped: Services, cursor lens/custom cursor, shatter divider, browser mockup, marquee (optional later).

## 8. Avatar prompt
In chat reply (previous message).
