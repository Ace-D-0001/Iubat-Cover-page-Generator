import { Check } from 'lucide-react'
import { COVER_ROUTES, PAGES, PageRoute } from '../config/site'
import { FaqList } from './FaqList'
import { Navigate, RouteLink } from './RouteLink'

/** Written help under the editor on each cover page type. */
export function PageGuide({ route, onNavigate }: { route: PageRoute; onNavigate: Navigate }) {
  const page = PAGES[route]
  if (!page.checklist) return null
  return (
    <section className="no-print mt-14 grid gap-12 border-t border-forest/20 pt-12 lg:grid-cols-2 lg:gap-16">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-forest">
          What to put on your {page.name.toLowerCase()}
        </h2>
        <ul className="mt-5 space-y-3">
          {page.checklist.map((item) => (
            <li key={item} className="flex gap-3 text-slate-800">
              <Check className="mt-1 h-4 w-4 shrink-0 text-leaf" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[65ch] leading-relaxed text-slate-700">{page.advice}</p>
      </div>
      <div>
        <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-forest">Questions</h2>
        <FaqList faqs={page.faqs ?? []} />
        <h2 className="mt-10 font-display text-xl font-bold tracking-tight text-forest">
          Other IUBAT pages you can make
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {COVER_ROUTES.filter((r) => r !== route).map((r) => (
            <li key={r}>
              <RouteLink to={r} onNavigate={onNavigate} className="inline-block py-2 font-medium text-leaf underline underline-offset-4 hover:text-forest">
                {PAGES[r].name}
              </RouteLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
