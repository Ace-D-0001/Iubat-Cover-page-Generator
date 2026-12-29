import { Download } from 'lucide-react'
import { SAMPLES } from '../config/samples'
import { PAGES } from '../config/site'
import { FaqList } from './FaqList'
import { Navigate, RouteLink } from './RouteLink'

export function SamplesPage({ onNavigate }: { onNavigate: Navigate }) {
  const page = PAGES.samples
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="max-w-[20ch] font-display text-4xl font-bold leading-tight tracking-tight text-forest sm:text-5xl">
        {page.heading}
      </h1>
      <p className="mt-4 max-w-[64ch] text-lg leading-relaxed text-slate-700">
        See how each IUBAT front page looks. Download a blank PDF to print and fill in by hand, or
        type your details and get a finished one.
      </p>
      <RouteLink to="editor" onNavigate={onNavigate} className="press mt-6 inline-flex h-13 items-center rounded-md bg-leaf px-6 font-bold text-white hover:bg-forest">
        Make a finished cover page
      </RouteLink>

      <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLES.map((s, i) => (
          <li key={s.file}>
            <img
              src={`/samples/${s.file}.jpg`}
              alt={`IUBAT ${s.name.charAt(0).toLowerCase()}${s.name.slice(1)} sample`}
              width={794}
              height={1123}
              loading={i < 2 ? 'eager' : 'lazy'}
              className="h-auto w-full bg-white shadow-[0_1px_3px_rgba(13,59,41,.25)]"
            />
            <h2 className="mt-4 font-display text-xl font-bold text-forest">{s.name}</h2>
            <p className="mt-1 leading-relaxed text-slate-700">{s.note}</p>
            <a
              href={`/samples/${s.file}-blank.pdf`}
              download
              className="press mt-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-leaf px-4 text-sm font-semibold text-leaf hover:bg-leaf hover:text-white"
            >
              <Download className="h-4 w-4" /> Blank PDF
              <span className="sr-only"> of the {s.name.toLowerCase()}</span>
            </a>
          </li>
        ))}
      </ul>

      <section className="mt-16 max-w-3xl">
        <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-forest">Questions</h2>
        <FaqList faqs={page.faqs!} />
      </section>
    </main>
  )
}
