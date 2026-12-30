import { Link, useParams } from 'react-router-dom'

/** Detail route /projects/:slug — lazy-loaded in Phase 6. Placeholder now. */
export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>()
  return (
    <main className="mx-auto max-w-4xl px-4 py-24">
      <h1 className="font-display text-3xl font-semibold">Project: {slug}</h1>
      <p className="mt-4 text-text-muted">Project detail page — Phase 6.</p>
      <Link to="/" className="mt-6 inline-block text-brand-green hover:underline">
        ← Back home
      </Link>
    </main>
  )
}
