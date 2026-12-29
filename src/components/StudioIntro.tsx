import { PAGES } from '../config/site'
import { FaqList } from './FaqList'
import { Navigate, RouteLink } from './RouteLink'

/** Shown while the studio loads, and to search engines. */
export function StudioIntro({ onNavigate }: { onNavigate: Navigate }) {
  const page = PAGES.studio
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-14 sm:px-6">
      <RouteLink to="home" onNavigate={onNavigate} className="font-semibold text-leaf underline underline-offset-4">
        IUBAT Cover Page
      </RouteLink>
      <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-forest sm:text-5xl">{page.heading}</h1>
      <p className="mt-4 text-lg leading-relaxed text-slate-700">{page.intro}</p>
      <p className="mt-6 font-semibold text-forest" role="status">Opening the studio…</p>
      <ul className="mt-6 list-disc space-y-2.5 pl-5 text-slate-800">
        {page.checklist!.map((c) => <li key={c}>{c}</li>)}
      </ul>
      <div className="mt-10"><FaqList faqs={page.faqs!} /></div>
    </main>
  )
}
