/**
 * Certificates — Content §6, owner-corrected (Phase 7).
 * Design'thon entry is a Certificate of Participation (not "Top 10").
 * Nothing invented: issuer/date stay "TBD" where unconfirmed.
 * credentialUrl intentionally unset — links arrive in a later phase.
 *
 * Image naming: the owner's real files in public/certificates/ (exact
 * names, spaces URL-encoded):
 *   Design_thon.png          → Design'thon participation
 *   Git.png                  → Git & GitHub Bootcamp
 *   Github_Actions.png       → Three-Tier Deployment with GitHub Actions
 *   SQL_Hackerank.png        → SQL
 *   IIT Ropar.png / Portenta_kit.png / ICAT.png — extra photos, not
 *   certificates; not wired to any card (unused for now).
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
    imageSrc: '/certificates/Github_Actions.webp',
  },
  {
    id: 'design-thon',
    title: 'Certificate of Participation, Frontend Design\u2019thon',
    issuer: 'LetsUpgrade',
    date: 'Jul 2025',
    imageSrc: '/certificates/Design_thon.webp',
  },
  {
    id: 'git-github',
    title: 'Git & GitHub Bootcamp',
    issuer: 'LetsUpgrade × NSDC × ITM Edutech',
    date: 'Jun 2025',
    imageSrc: '/certificates/Git.webp',
  },
  {
    id: 'build-rag-chatbot',
    title: 'Build RAG Chatbot with Python',
    issuer: 'LetsUpgrade',
    date: 'May 2025',
    imageSrc: undefined, // image file TBD (placeholder until placed)
  },
  {
    id: 'matlab-onramp',
    title: 'MATLAB Onramp',
    issuer: 'MathWorks',
    date: '2025',
    imageSrc: undefined, // image file TBD (placeholder until placed)
  },
  {
    id: 'sql',
    title: 'SQL',
    issuer: 'TBD',
    date: 'TBD',
    imageSrc: '/certificates/SQL_Hackerank.webp',
  },
]
