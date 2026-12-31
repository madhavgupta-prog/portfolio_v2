/** Journey node (owner fix-pass: 7 nodes; texts shortened to ~2 lines on desktop). */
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
    summary: 'Shivalik Public School, Patiala; class 10 (CBSE), strong core-subject base.',
  },
  {
    n: 2,
    period: '2023–2024',
    title: 'Senior Secondary & JEE',
    summary: 'PCM at Gems Public School, Patiala — 86% in 12th; Lakshya coaching; JEE Mains 97 percentile.',
  },
  {
    n: 3,
    period: 'Aug 2024',
    title: 'NIT Jalandhar',
    summary: 'Started B.Tech in Instrumentation & Control (2024–2028); now in 3rd year.',
  },
  {
    n: 4,
    period: 'Dec 2024',
    title: 'Dance Club',
    summary: 'Joined the Inter-Collegiate Performing Arts club; represents the institute in competitions.',
  },
  {
    n: 5,
    period: 'Jul 2025',
    title: "Frontend Design'thon",
    summary: "Competed in LetsUpgrade's Frontend Design'thon and built the first deployed website of my career.",
  },
  {
    n: 6,
    period: 'Jul–Sep 2025',
    title: 'Student Ambassador',
    summary: 'LetsUpgrade (with ITM & GDG Mumbai): promoted upskilling workshops to 200+ students.',
  },
  {
    n: 7,
    period: 'Jun–Jul 2026',
    title: 'Research Intern, IIT Ropar',
    summary: 'BLE + IoT cloud environmental monitoring; first-data latency cut from 2 min to under 10 s.',
  },
]
