# PRD v3 — MG Portfolio (React + TypeScript + GSAP + Three.js preloader)

> v3.2: **Certificates section**, Projects = **Option A (deck → spread)** with GitHub/Know-more button rule, simple mobile for now, content from resumes. v3.1: content from README + Journey screenshot added (see 04-Content). v3 changes: Three.js MG preloader (from your prototype), **Services replaced by a "Journey" stair-timeline with scroll-traced line**, "Know more" placeholder buttons, HeatWin added under Core/IoT, music toggle kept. Dipram's site is **reference only** — all code, copy and assets are original.

## 1. Brand & theme
- Dark on every page. Base near-black/teal-black; accents = logo gradient (teal → green). White only for text/icons.
- Preloader bg `#132C2F` and 3D tube gradient `#1F8291 → #52EB9C` come from your prototype. UI gradient sampled from logo PNG: `#3DB9AC → #41DF97`.
- Name used on the site: **Madhav Gupta (MG)** — assumed from your GitHub handle; correct me if different.

## 2. Reference vs. ours
| Area | Decision |
|---|---|
| Preloader | Your Three.js single-trace MG (bloom glow), refactored for production |
| Hero | Giant name behind **avatar cut-out**, own layout/animation |
| Cursor lens / custom cursor / shatter dividers / browser mockups | Dropped |
| Services | **Removed** → replaced by **Journey** (timeline) |
| Projects | Category tabs + own card animation + detail route |
| Contact + Footer | Same pattern (form + visit/like counter), own code |
| Music | **Kept** — toggle now, track added later |

## 3. Experience flow
Preloader → open → **Hero → About → Journey → Projects → Certificates → Get in Touch → Footer**.
Routes: `/`, `/projects/:slug`, later `/journey/:slug` (not built yet).

## 4. Journey (new)
Professional stair/zig-zag timeline: *what you did and when*. A glowing line traces down the page as you scroll, stepping between **alternating left/right edges**; each node lights up when the line reaches it and its card reveals.
- Card = period, title, 2–3 line summary, tags, **"Know more →" button (non-working for now)**.
- Later: each button opens a detail page with images and the story of that period.
- Content needed from you: 4–8 milestones (education, hackathons, internships, projects, roles) with dates.

## 5. Projects
Each card is a mini case study with criteria chips (**Problem · Role · Stack · Outcome · Status**). **Button rule:** GitHub link exists → "GitHub" button, otherwise → "Know more" (non-working for now). Cover = name-only placeholder until images arrive.
| Category | Projects |
|---|---|
| **Core / IoT** | HEATWIN, BreathGuard, PV Array Optimisation |
| **Tech** | FairShare, Control Smart Devices (contributor), AI Engineer Journey |
| **Analytical** | Online Retail Analytics |
| Also built | React Media Search, Portfolio v1 (HTML/CSS/JS), OptiMilk Colorimeter |
Animation: **auto-advancing infinite carousel** (v3.3 owner redesign; arrows +
swipe + autoplay) on desktop and mobile; BLE Environmental Monitoring was
removed as a Projects card (v3.3) — it will live in the IIT Ropar Journey
node's future detail page instead. Full data in **04-Content**.

## 5b. Certificates
Cards in an **infinite GSAP slider**; a caption under the slider (title · issuer · date · type) **changes with the active card**. Autoplay + drag/arrows/keyboard; pauses on hover/focus/off-screen. Mobile: swipe with scroll-snap. 6 items now (Three-Tier Deployment, Frontend Design'thon, Git & GitHub Bootcamp, RAG Chatbot with Python, MATLAB Onramp, SQL).

## 6. Functional requirements
| Feature | Requirement |
|---|---|
| Preloader | Trace → glow → open, ~3.5 s, skippable, once per session, WebGL/reduced-motion fallback |
| Navbar | Sticky, scrollspy (Home · About · Journey · Projects · Certificates · Contact), mobile drawer |
| Hero | Name behind avatar, role lines, 2 CTAs, social rail |
| About | Scroll-scrubbed highlight text, skills/tools row |
| Journey | Scroll-drawn stair line, alternating nodes, placeholder "Know more" |
| Projects | Deck→spread intro (desktop), tabs → Flip filter → cards; GitHub / Know-more button; detail route later |
| Certificates | Infinite card slider + changing caption |
| Contact | Validated form → real delivery, success/error states |
| Footer | Socials + tagline + © line (visit/like counters removed in v3.3) |
| Music | Toggle (muted by default, starts only after a click, remembers choice) |

## 7. Non-functional
Lighthouse ≥ 90 (measure with intro on and off). Responsive 360/768/1024/1440+. Reduced-motion respected. Keyboard + focus states. SEO meta/OG/sitemap.

## 8. Open items (details in 04-Content §8)
1. Answer the flags in 04-Content §4, §5, §7 (class-11 dates, SP/MERN/EC25-G, phone/CGPA visibility, LeetCode 200+ vs 250+).
2. Resume PDF to link; avatar; music track; project/certificate images (WebP spec in 04-Content §8).
3. HEATWIN status/outcome/stack; any extra LinkedIn details (paste or "Save to PDF").
4. Backend for form + counters (Supabase suggested).
