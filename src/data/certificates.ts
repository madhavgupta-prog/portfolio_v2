/**
 * Certificates — Content §6, owner-corrected (Phase 7).
 * Design'thon entry is a Certificate of Participation (not "Top 10").
 * Nothing invented: issuer/date stay "TBD" where unconfirmed.
 * credentialUrl intentionally unset — links arrive in a later phase.
 *
 * Image naming convention: slugified title → /certificates/<slug>.<ext>
 * (e.g. "Frontend Design'thon" → design-thon.png, "Git & GitHub Bootcamp" →
 * git-github.png, "Build RAG Chatbot with Python" → build-rag-chatbot.png,
 * "MATLAB Onramp" → matlab-onramp.png, "Three-Tier Application Deployment
 * with GitHub Actions" → three-tier-deployment.png, SQL → sql.png).
 * Missing files render the gradient placeholder card (no broken images).
 */
export interface Certificate {
  id: string
  title: string
  issuer: string
  date: string
  imageSrc?: string
  credentialUrl?: string
}

export const CERTIFICATES: Certificate[] = [
  {
    id: 'three-tier-deployment',
    title: 'Three-Tier Application Deployment with GitHub Actions',
    issuer: 'Train With Shubham',
    date: 'May 2026',
    imageSrc: '/certificates/three-tier-deployment.png',
  },
  {
    id: 'design-thon',
    title: 'Certificate of Participation, Frontend Design\u2019thon',
    issuer: 'LetsUpgrade',
    date: 'Jul 2025',
    imageSrc: '/certificates/design-thon.png',
  },
  {
    id: 'git-github',
    title: 'Git & GitHub Bootcamp',
    issuer: 'LetsUpgrade × NSDC × ITM Edutech',
    date: 'Jun 2025',
    imageSrc: '/certificates/git-github.png',
  },
  {
    id: 'build-rag-chatbot',
    title: 'Build RAG Chatbot with Python',
    issuer: 'LetsUpgrade',
    date: 'May 2025',
    imageSrc: '/certificates/build-rag-chatbot.png',
  },
  {
    id: 'matlab-onramp',
    title: 'MATLAB Onramp',
    issuer: 'MathWorks',
    date: '2025',
    imageSrc: '/certificates/matlab-onramp.png',
  },
  {
    id: 'sql',
    title: 'SQL',
    issuer: 'TBD',
    date: 'TBD',
    imageSrc: '/certificates/sql.png',
  },
]
