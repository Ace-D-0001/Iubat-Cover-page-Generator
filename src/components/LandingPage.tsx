import React, { useMemo } from 'react'
import { FileDown } from 'lucide-react'
import { StudioDemo } from './StudioDemo'
import { COVER_ROUTES, PAGES } from '../config/site'
import {
  CoverPageData,
  DEFAULT_COVER_DATA,
  DocType,
  TEMPLATES,
  TemplateId,
} from '../types/coverPage'
import { CoverThumbnail } from './CoverPagePreview'
import { FaqList } from './FaqList'
import { HeroPrinter } from './HeroPrinter'
import { Navigate, RouteLink } from './RouteLink'

interface LandingPageProps {
  onPickTemplate: (id: TemplateId) => void
  onNavigate: Navigate
}

const SAMPLE: CoverPageData = {
  ...DEFAULT_COVER_DATA,
  topic: 'Your Topic Goes Here',
  showNumber: true,
}
const SAMPLE_TYPES: Partial<Record<TemplateId, DocType>> = {
  labtable: 'lab',
  details: 'lab',
  formal: 'project',
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onPickTemplate,
  onNavigate,
}) => {
  const gallery = useMemo(
    () =>
      TEMPLATES.map((t) => ({
        ...t,
        data: { ...SAMPLE, template: t.id, docType: SAMPLE_TYPES[t.id] ?? 'assignment' },
      })),
    [],
  )

  return (
    <main className="flex-1">
      <HeroPrinter onNavigate={onNavigate} onPickTemplate={onPickTemplate} />

      <section id="designs" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="font-display text-3xl font-bold tracking-tight text-forest sm:text-4xl">
          Pick an IUBAT cover page design
        </h2>
        <p className="mt-3 max-w-[62ch] text-slate-700">
          Every design works for single and group submissions. You can switch later without typing
          anything again.
        </p>
        <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-9 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-4">
          {gallery.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={(e) => {
                  // Hand this thumbnail to the view transition so it becomes the preview.
                  document.querySelectorAll<HTMLElement>('.vt-cover').forEach((n) => (n.style.viewTransitionName = 'none'))
                  const sheet = e.currentTarget.querySelector<HTMLElement>('.sheet-top')
                  if (sheet) sheet.style.viewTransitionName = 'cover'
                  onPickTemplate(t.id)
                }}
                className="group block w-full cursor-pointer text-left"
              >
                <span className="sheet-stack deal-in">
                  <span className="sheet-top block">
                    <CoverThumbnail data={t.data} />
                  </span>
                </span>
                <span className="mt-4 block font-display text-lg font-bold text-forest group-hover:underline underline-offset-4">
                  {t.name}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-slate-600">{t.note}</span>
              </button>
            </li>
          ))}
          <li className="flex flex-col justify-end border-t border-forest/20 pt-4 lg:border-t-0">
            <p className="font-display text-lg font-bold text-forest">Your department’s format missing?</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Send a sample and it can be added for everyone.
            </p>
            <RouteLink to="support" onNavigate={onNavigate} className="mt-1 inline-block py-2.5 text-sm font-semibold text-leaf underline underline-offset-4">
              Send in a design
            </RouteLink>
          </li>
        </ul>
      </section>

      <section className="overflow-hidden bg-forest text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
          <div>
            <h2 className="max-w-[16ch] font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Move it, turn it, make it yours
            </h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-white/85">
              Cover Studio is a full editor for your cover page. Drag every part, add tables,
              pictures and Bangla text, choose from 12 borders, and save more than one page in a PDF.
            </p>
            <RouteLink
              to="studio"
              onNavigate={onNavigate}
              className="press mt-7 inline-flex h-13 items-center rounded-md bg-marker px-6 font-bold text-forest hover:bg-white"
            >
              Open Cover Studio
            </RouteLink>
          </div>
          <StudioDemo />
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-forest">
              What are you submitting?
            </h2>
            <p className="mt-3 max-w-[44ch] text-slate-700">
              Each page has the right fields, a checklist of what to include, and answers to common questions.
            </p>
          </div>
          <ul className="border-t border-forest/20">
            {COVER_ROUTES.map((r) => (
              <li key={r} className="border-b border-forest/20">
                <RouteLink
                  to={r}
                  onNavigate={onNavigate}
                  className="group grid gap-1 py-4 sm:grid-cols-[15rem_1fr] sm:gap-6"
                >
                  <span className="font-semibold text-forest group-hover:underline underline-offset-4">
                    {PAGES[r].name}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-600">{PAGES[r].intro}</span>
                </RouteLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-forest">
            Questions students ask
          </h2>
          <p className="mt-3 max-w-[44ch] text-slate-700">
            Made for students of the International University of Business Agriculture and Technology,
            in every program from BCSE to BSN.
          </p>
          <RouteLink
            to="editor"
            onNavigate={onNavigate}
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-md bg-leaf px-5 font-semibold text-white hover:bg-forest"
          >
            <FileDown className="h-5 w-5" /> Make a cover page
          </RouteLink>
        </div>
        <FaqList faqs={PAGES.home.faqs!} />
      </section>
    </main>
  )
}
