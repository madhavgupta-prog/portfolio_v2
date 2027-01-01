# Content Pack v3 — MG Portfolio

Sources: 3 resumes, GitHub README, LinkedIn profile PDF + 3 posts + 1 repost, Journey screenshot, your answers. **[draft]** = my wording of your facts · **TBD** = not given · **[confirm]** = needs your yes/no.

## 1. Identity & contact
- **Madhav Gupta (MG)** — NIT Jalandhar (ICE '28) · B.Tech Instrumentation & Control (Aug 2024 – Jul 2028, **now in 3rd year**) · MERN · Py/C/C++ · Open Source · full-stack → AI engineer · IoT/embedded
- Hero role lines [draft]: left `INSTRUMENTATION & CONTROL ENGINEERING` · right `IOT · FULL-STACK · AI ENGINEER`
- Links: LinkedIn `https://www.linkedin.com/in/madhav-gupta-435804354` · GitHub `https://github.com/madhavgupta-prog` · LeetCode `https://leetcode.com/u/madhavg_9988/` · Instagram `https://instagram.com/iz.madhav_gupta` · Email `madhavg.ic.24@nitj.ac.in` · (Code360 / CodeChef: profile links TBD)
- **Phone: not shown anywhere on the site.** CGPA: not shown. Location: Punjab, India.
- Resume button: **exists** — hero primary CTA "Resume" → `public/resume.pdf` (owner places the file), opens in a new tab.
- Contact form fields: Name · Email · Message. Socials: GitHub, LinkedIn, LeetCode, Instagram, Email (no phone).

## 2. About [owner-approved fix-pass]
> Hi, I'm **Madhav**, an **Instrumentation & Control Engineering** student at NIT Jalandhar. **Constantly learning, constantly improving** — I embrace new ideas and turn them into **actionable outcomes**.

No stat chips (removed in the fix-pass). Skills below; "Beyond code" strip (optional): Competitive dance · Singing · Photography · Sports · UI/UX trends · Gen AI.

## 3. Skills (merged)
- **Languages:** C, C++, Python, JavaScript, TypeScript, HTML, CSS
- **Frontend:** React, React Router, Axios, GSAP
- **Backend & DB:** FastAPI, Node.js, Express, REST, JWT, PostgreSQL, MySQL, MongoDB, Supabase
- **Data & Vision:** Pandas, NumPy, SQL, Power BI, RFM analysis, data cleaning, OpenCV
- **AI / LLM:** RAG, Ollama, Groq, learning more…
- **Core & Hardware:** Arduino, ESP32, Portenta H7, Nicla Sense ME, CRO, MATLAB/Simulink
- **Tools:** Git, GitHub Actions, Docker, Postman, VS Code, Vercel, Figma, Excel
- **CS fundamentals:** DSA, OOP, DBMS, OS, CN

## 4. Journey [owner-approved fix-pass: 7 nodes; each has inert "Know more →"]
| # | Period | Title | Summary (≈2 lines desktop) |
|---|---|---|---|
| 1 | Till 2022 | Secondary Education | Shivalik Public School, Patiala; class 10 (CBSE), strong core-subject base. |
| 2 | 2023–2024 | Senior Secondary & JEE | PCM at Gems Public School, Patiala — 86% in 12th; Lakshya coaching; JEE Mains 97 percentile. |
| 3 | Aug 2024 | NIT Jalandhar | Started B.Tech in Instrumentation & Control (2024–2028); now in 3rd year. |
| 4 | Dec 2024 | Dance Club | Joined the Inter-Collegiate Performing Arts club; represents the institute in competitions. |
| 5 | Jul 2025 | Frontend Design'thon | Competed in LetsUpgrade's Frontend Design'thon and built the first deployed website of my career. |
| 6 | Jul–Sep 2025 | Student Ambassador | LetsUpgrade (with ITM & GDG Mumbai): promoted upskilling workshops to 200+ students. |
| 7 | Jun–Jul 2026 | Research Intern, IIT Ropar | BLE + IoT cloud environmental monitoring; first-data latency cut from 2 min to under 10 s. |
Removed in the fix-pass: PV Array Optimisation, FairShare, AI Engineer Journey nodes — **no project boxes or project start dates in Journey**. Class 11 not shown separately (only Lakshya coaching). Supervisor names are not shown.

## 5. Projects — 8 featured + 2 "Also built"
**Button rule:** GitHub exists → "GitHub"; else → "Know more" (inert). Covers = name-only placeholders until images arrive. **No LTE module name anywhere.**
| Slug | Cat. | Title | Facts | Role · Status | Outcome chip | Stack | Button |
|---|---|---|---|---|---|---|---|
| `heatwin` | Core/IoT | HEATWIN | Heat-exchanger digital twin with PID control and fault monitoring | Author · TBD | TBD | TBD | GitHub |
| `breathguard` | Core/IoT | BreathGuard | Non-contact breathing & presence detection (24 GHz Doppler radar) for elderly monitoring and occluded-victim detection; analog amp + band-pass conditioning; FFT breathing-rate on ESP32; backend for real-time alerts | Author · Ongoing | FFT breathing rate | Python, Embedded C++ (ESP32), signal processing | Know more |
| `pv-array` | Core/IoT | PV Array Optimisation | 4×4 PV array in MATLAB/Simulink: TCT, Series-Parallel, Bridge-Link, Honeycomb under uniform and partial shading; blocking diodes replaced by a MOSFET-based approach to cut ~0.7 V conduction loss | **Team member** · Done | **158.5 W → 159.9 W** (ideal 160 W) | MATLAB, Simulink | Know more |
| `fairshare` | Tech | FairShare (Trip Expense Tracker) | Graph-based debt simplification minimising settle-up transactions; dynamic groups, custom splits, live balances. Jul 2026–now | Author · Ongoing (moving to MERN) | Fewer transactions | React, TypeScript → MERN, OAuth | GitHub |
| `control-smart-devices` | Tech | Control Smart Devices | Open-source smart-home platform (bundlab) | **Contributor** · Ongoing · **Open-source contribution** | — | KivyMD, FastAPI, PostgreSQL, MQTT, Docker, ESP32 | GitHub |
| `ai-engineer-journey` | Tech | AI Engineer Journey | Actively tracking and building along a self-directed AI engineering path: LLMs, RAG, agents, LangGraph, MCP; local models via Ollama. **Learning initiative — not a finished original product** | Learning initiative · Learning | — | Python, LangGraph, Ollama | GitHub |
| `online-retail-analytics` | Analytical | Online Retail Analytics | Cleaned 1M+ row UK e-commerce data (Pandas); MySQL schema + queries (revenue by country, top products, monthly trends); RFM segmentation; Power BI dashboard | Author · Done | **1M+ rows · 5,800+ customers** | Python, MySQL, Power BI | GitHub |
| `react-tut` | Also built | React Media Search | React media search app | Author | — | React | GitHub |
| `portfolio-v1` | Also built | Portfolio v1 | First portfolio: HTML, CSS, JS, live style switcher, responsive, Vercel (Design'thon, Jul 2025) | Author · Done | Live theme switcher | HTML, CSS, JS | GitHub + Live **(URLs TBD)** |
| `optimilk-colorimeter` | Also built (Core/IoT) | OptiMilk Colorimeter | Detects absorbance of a chemical sample placed in the optical path, using a TCS RGB sensor to measure the light reaching it | Author · Done | — | TCS RGB sensor, embedded | Know more (TBD) |

Removed as a Projects card in v3.3: `ble-iot-monitoring` (BLE Environmental
Monitoring, IIT Ropar internship project) — will be mentioned in the IIT Ropar
Journey node's future "Know more" detail page instead. BreathGuard carries a
"Team project" chip (same style as PV's) and Control Smart Devices an
"Open-source contribution" chip.
GitHub URLs: `github.com/madhavgupta-prog/<HEATWIN | Fairshare | ai-engineer-journey | online-retail-analytics | react-tut>`, `github.com/bundlab/control-smart-devices`.

## 6. Certificates (conveyor; newest first; 6 cards) [owner-corrected]
| Title | Issuer | Date | Type |
|---|---|---|---|
| Three-Tier Application Deployment with GitHub Actions | Train With Shubham | May 2026 | Certificate |
| Certificate of Participation, Frontend Design'thon | LetsUpgrade | Jul 2025 | Participation |
| Git & GitHub Bootcamp | LetsUpgrade × NSDC × ITM Edutech | Jun 2025 | Certificate |
| Build RAG Chatbot with Python | LetsUpgrade | May 2025 | Certificate |
| MATLAB Onramp | MathWorks | 2025 | Certificate |
| SQL | TBD | TBD | Certificate |
Images: `/certificates/` (owner's real filenames: Github_Actions, Design_thon, Git, SQL_Hackerank; RAG Chatbot + MATLAB intentionally image-less for now — placeholders). Credential links: later phase.
**Cards display image only** (owner: no on-card captions for now; info lives in an sr-only list).

## 7. Decisions recorded
No "Top 10" claim anywhere (no proof) — only "competed" · PV = team project (same as resume project) · Portfolio v1 = placeholder card, data later · Certificates: all images/links to be supplied together later · Phone hidden · CGPA hidden · LeetCode 250+ · LTE model omitted · "BreathGuard" spelling · FairShare stack "React, TypeScript → MERN" · now 3rd year · class 11 not shown, only Lakshya coaching.

## 8. Still to supply (placeholders until then)
1. All certificate images/credential links together; SQL certificate issuer/date.
2. Portfolio v1: GitHub + live URLs and details (placeholder card for now).
3. HEATWIN status/outcome/stack; project cover images; Code360/CodeChef links (optional).
4. Resume PDF, avatar, music track, logo SVG.
5. Housekeeping: your resumes still say "Top 10" for the Design'thon and the core resume has placeholder LinkedIn/GitHub links — worth fixing so they match the site.

## 9. Image format
Project/certificate covers: **WebP, 16:10, 1600×1000** (≤250 KB) · avatar: **WebP with alpha, 4:5, ≥2000 px tall** · logo: **SVG**.
