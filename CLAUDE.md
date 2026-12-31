# Agent Brief — MG Portfolio (read this first)

You are building the portfolio of **Madhav Gupta (MG)** from scratch with **React + TypeScript + Vite + Tailwind + GSAP + Lenis (+ Three.js for the preloader only)**.

## Read in this order
1. `docs/01-PRD.md` — what to build · 2. `docs/02-Design-Structure.md` — look, motion, components · 3. `docs/03-TRD.md` — architecture, folders, perf · 4. `docs/04-Content.md` — all real copy/data · 5. `reference/` — preloader prototype + frames.
If two docs conflict, the **later version note at the top of the PRD** wins; ask if still unclear.

## Repo setup
New project in a **new repo/folder** (suggested `madhav-portfolio`). The old HTML/CSS/JS portfolio repo is **not** the base: do not edit it or import its code; it is only a source of images/copy if the owner copies something over.

## Hard rules
- **Original code only.** Other sites (e.g. dipram.in) were *inspiration*; never copy their code, copy, assets or layout. The preloader prototype in `reference/` is the owner's own — refactor it as described in TRD §4.
- **Dark theme everywhere.** Use the tokens in Design §1. No light mode in v1.
- **No cursor-follow / lens / hover-reveal-circle effects. No custom cursor.**
- **Never show phone number or CGPA. Never name the LTE module.** 
- **Never invent content.** Use only `04-Content.md`. Missing facts stay `TBD`; images are name-only placeholders; "Know more" buttons are inert (`aria-disabled`).
- TypeScript `strict`, no `any`. GSAP only through `useGSAP`/`gsap.context` (always cleaned up). Animate `transform`/`opacity`/`clip-path` only. Respect `prefers-reduced-motion`. Mobile = simple layouts for now (see Design §5, §5b).
- A11y: keyboard reachable, visible focus, ARIA tabs for project categories, `aria-live` for form status/cert caption.
- Perf: initial JS < 250 KB gz (Three.js is a lazy chunk, first visit only); dispose the WebGL scene after the intro; WebP images with width/height.

## PROGRESS.md — keep it current
At the end of **every phase**, update `PROGRESS.md` (repo root): which phases are
done / in progress / next, the standing content decisions, dev commands and known
issues. A new session resumes from that file first.

## Working method
Work **phase by phase** (TRD §9). After each phase: run `npm run build` + typecheck + lint, summarise what changed, list anything uncertain, and **stop for review**. Don't start the next phase unasked.
Phases: 1 tokens/shell/Lenis → 2 preloader + intro orchestration → 3 hero + avatar → 4 about → 5 journey trace → 6 projects (deck→spread, tabs/Flip, cards) → 7 certificates slider → 8 contact + backend → 9 footer counters + music → 10 perf/a11y pass.

## Placeholders you must create
`public/avatar.webp` (temporary silhouette), `public/audio/` (empty; music toggle shows "Track coming soon" until a file exists), project/certificate covers (name-only gradient cards), logo (`public/logo.svg` if provided, otherwise a text "MG" mark).

## Kickoff prompt (paste into the agent)
> Read AGENTS/CLAUDE brief and everything in `docs/`. Scaffold the Vite + React + TS + Tailwind project exactly per TRD §3 and do **Phase 1 only** (tokens, Tailwind config, fonts, Lenis + ScrollTrigger sync, Navbar/Footer shells, route skeleton). Show me the result and the questions you have before Phase 2.
