/** Journey node — Content §4. Texts verbatim; nothing invented. */
export interface JourneyItem {
  /** 1-based node number. */
  n: number
  period: string
  title: string
  summary: string
  /** Optional detail route — unused for now ("Know more" is inert). */
  detailHref?: string
}

export const JOURNEY_ITEMS: JourneyItem[] = [
  {
    n: 1,
    period: 'Till 2022',
    title: 'Secondary Education',
    summary:
      'Shivalik Public School, Patiala; class 10 (CBSE) with a strong foundation in core subjects.',
  },
  {
    n: 2,
    period: '2023–2024',
    title: 'Senior Secondary & JEE',
    summary:
      'PCM at Gems Public School, Patiala (CBSE) — 86% in 12th. Class 11–12 coaching at Lakshya Institute; JEE Mains 97 percentile (rank ≈ 47000), just short of Advanced.',
  },
  {
    n: 3,
    period: 'Aug 2024',
    title: 'NIT Jalandhar',
    summary:
      'Started B.Tech in Instrumentation & Control (2024–2028); now in 3rd year.',
  },
  {
    n: 4,
    period: 'Dec 2024',
    title: 'Dance Club',
    summary:
      'Joined the Inter-Collegiate Performing Arts club; represents the institute in inter-collegiate competitions.',
  },
  {
    n: 5,
    period: 'Jul 2025',
    title: "Frontend Design'thon & first portfolio",
    summary:
      "Competed in LetsUpgrade's Frontend Design'thon and shipped my first portfolio in HTML, CSS and JS with a live theme switcher, deployed on Vercel.",
  },
  {
    n: 6,
    period: 'Jul–Sep 2025',
    title: 'Student Ambassador',
    summary:
      'LetsUpgrade (with ITM & GDG Mumbai): promoted upskilling workshops to 200+ students.',
  },
  {
    n: 7,
    period: 'Mar 2026',
    title: 'PV Array Optimisation',
    summary:
      'Team project in MATLAB/Simulink: four PV topologies under shading, and a MOSFET-based replacement for blocking diodes (159.9 W vs 158.5 W).',
  },
  {
    n: 8,
    period: 'Jun–Jul 2026',
    title: 'Research Intern, IIT Ropar',
    summary:
      'Dept. of Electrical Engineering: BLE + IoT cloud environmental monitoring; first-data latency cut from 2 min to under 10 s.',
  },
  {
    n: 9,
    period: 'Jul 2026',
    title: 'FairShare',
    summary:
      'Started the trip-expense tracker with a graph-based settle-up algorithm.',
  },
  {
    n: 10,
    period: 'Now',
    title: 'AI Engineer Journey',
    summary:
      'Learning LLMs, RAG, agents, LangGraph and MCP with local models via Ollama.',
  },
]
