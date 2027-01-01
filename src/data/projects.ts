/**
 * Project — TRD §13 shape. Facts from Content §5 only; nothing invented.
 * Categories: 'core-iot' (blue accent) · 'tech' (amber accent) · 'analytical'
 * (brand green accent) · 'also-built' (neutral). Accent tokens live in
 * globals.css (--color-cat-core / --color-cat-tech / --color-cat-analytical).
 */
export type Category = 'core-iot' | 'tech' | 'analytical' | 'also-built'

export interface Project {
  slug: string
  title: string
  category: Category
  oneLiner: string
  role: string
  status: 'Done' | 'Ongoing' | 'Learning' | 'TBD'
  outcome?: string
  stack: string[]
  githubUrl?: string
  liveUrl?: string
  featured: boolean
  /**
   * Optional chips rendered beside the role chip (e.g. "Team project",
   * "Open-source contribution"). Kept free-form so wording stays exact.
   */
  extraChips?: string[]
}

/**
 * One-liners: shortened from the Content §5 facts (≤ ~110 chars), no start
 * dates/periods (status chip only), LTE module never named, PV and BreathGuard
 * = "Team project" chips with no teammate names.
 */
export const PROJECTS: Project[] = [
  {
    slug: 'heatwin',
    title: 'HEATWIN',
    category: 'core-iot',
    oneLiner: 'Heat-exchanger digital twin with PID control and fault monitoring.',
    role: 'Author',
    status: 'TBD',
    stack: [],
    githubUrl: 'https://github.com/madhavgupta-prog/HEATWIN',
    featured: true,
  },
  {
    slug: 'breathguard',
    title: 'BreathGuard',
    category: 'core-iot',
    oneLiner:
      'Non-contact breathing & presence detection (24 GHz radar) for elderly monitoring and occluded-victim detection.',
    role: 'Author',
    status: 'Ongoing',
    outcome: 'FFT breathing rate',
    extraChips: ['Team project'],
    stack: ['Python', 'Embedded C++ (ESP32)', 'Signal processing'],
    featured: true,
  },
  {
    slug: 'pv-array',
    title: 'PV Array Optimisation',
    category: 'core-iot',
    oneLiner:
      '4×4 PV array in MATLAB/Simulink: four topologies under shading; MOSFET-based replacement for blocking diodes.',
    role: 'Team project',
    status: 'Done',
    outcome: '158.5 W → 159.9 W (ideal 160 W)',
    stack: ['MATLAB', 'Simulink'],
    featured: true,
  },
  {
    slug: 'fairshare',
    title: 'FairShare',
    category: 'tech',
    oneLiner:
      'Trip expense tracker: graph-based debt simplification minimising settle-up transactions; dynamic groups, live balances.',
    role: 'Author',
    status: 'Ongoing',
    outcome: 'Fewer settle-up transactions',
    stack: ['React', 'TypeScript → MERN', 'OAuth'],
    githubUrl: 'https://github.com/madhavgupta-prog/Fairshare',
    featured: true,
  },
  {
    slug: 'control-smart-devices',
    title: 'Control Smart Devices',
    category: 'tech',
    oneLiner: 'Open-source smart-home platform (bundlab).',
    role: 'Contributor',
    status: 'Ongoing',
    extraChips: ['Open-source contribution'],
    stack: ['KivyMD', 'FastAPI', 'PostgreSQL', 'MQTT', 'Docker', 'ESP32'],
    githubUrl: 'https://github.com/bundlab/control-smart-devices',
    featured: true,
  },
  {
    slug: 'ai-engineer-journey',
    title: 'AI Engineer Journey',
    category: 'tech',
    oneLiner:
      'Actively tracking and building along a self-directed AI engineering path: LLMs, RAG, agents, LangGraph, MCP, local models via Ollama.',
    role: 'Learning initiative',
    status: 'Learning',
    stack: ['Python', 'LangGraph', 'Ollama'],
    githubUrl: 'https://github.com/madhavgupta-prog/ai-engineer-journey',
    featured: true,
  },
  {
    slug: 'online-retail-analytics',
    title: 'Online Retail Analytics',
    category: 'analytical',
    oneLiner:
      'Cleaned 1M+ row UK e-commerce data; MySQL queries; RFM segmentation; Power BI dashboard.',
    role: 'Author',
    status: 'Done',
    outcome: '1M+ rows · 5,800+ customers',
    stack: ['Python', 'MySQL', 'Power BI'],
    githubUrl: 'https://github.com/madhavgupta-prog/online-retail-analytics',
    featured: true,
  },
  {
    slug: 'react-tut',
    title: 'React Media Search',
    category: 'also-built',
    oneLiner: 'React media search app.',
    role: 'Author',
    status: 'Done',
    stack: ['React'],
    githubUrl: 'https://github.com/madhavgupta-prog/react-tut',
    featured: false,
  },
  {
    slug: 'portfolio-v1',
    title: 'Portfolio v1',
    category: 'also-built',
    oneLiner: 'First portfolio: HTML, CSS, JS, live style switcher, responsive. (URLs TBD)',
    role: 'Author',
    status: 'Done',
    outcome: 'Live theme switcher',
    stack: ['HTML', 'CSS', 'JS'],
    featured: false,
  },
  {
    slug: 'optimilk-colorimeter',
    title: 'OptiMilk Colorimeter',
    category: 'core-iot',
    oneLiner:
      'Detects absorbance of a chemical sample in the optical path using a TCS RGB sensor to measure the light reaching it.',
    role: 'Author',
    status: 'Done',
    stack: ['TCS RGB sensor', 'Embedded C++'],
    featured: false,
  },
]
