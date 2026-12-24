import React from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  Users,
} from 'lucide-react'
import { PageRoute } from '../config/site'
import { CoverPagePreview } from './CoverPagePreview'
import { DEFAULT_COVER_DATA } from '../types/coverPage'

interface LandingPageProps {
  onSelectClassic: () => void
  onNavigate: (page: PageRoute) => void
}

const COMING_SOON_STYLES = [
  {
    id: 'modern-minimal',
    name: 'Modern Minimalist',
    tag: 'Clean Accent Bar',
    accent: 'bg-emerald-600',
    borderStyle: 'border-l-4 border-emerald-600',
  },
  {
    id: 'double-border',
    name: 'Classic Double-Border',
    tag: 'Formal Academic',
    accent: 'bg-slate-800',
    borderStyle: 'border-4 border-double border-emerald-700',
  },
  {
    id: 'lab-pro',
    name: 'Lab Report Pro',
    tag: 'Structured Lab Grid',
    accent: 'bg-teal-600',
    borderStyle: 'border-2 border-teal-700',
  },
]

export const LandingPage: React.FC<LandingPageProps> = ({
  onSelectClassic,
  onNavigate,
}) => {
  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden border-b border-emerald-950/10 bg-[#f6f8f5]">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-24 -top-40 h-[34rem] w-[34rem] rounded-full bg-emerald-200/35 blur-3xl" />
          <div className="absolute -left-32 bottom-[-20rem] h-[38rem] w-[38rem] rounded-full bg-amber-100/50 blur-3xl" />
          <div className="hero-grid absolute inset-0 opacity-40" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid lg:grid-cols-[1.05fr_.95fr] gap-10 lg:gap-14 items-center">
          <div className="max-w-2xl">
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white/85 border border-emerald-900/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 shadow-sm mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
              Made for IUBAT students
              <span className="text-emerald-900/30">·</span> Free to use
            </div>

            <h1
              className="animate-fade-up text-[2.55rem] sm:text-5xl lg:text-[3.55rem] font-bold tracking-[-0.045em] text-slate-950 leading-[1.08]"
              style={{ animationDelay: '80ms' }}
            >
              IUBAT cover pages, <span className="text-emerald-800">ready to submit.</span>
            </h1>

            <p
              className="animate-fade-up mt-5 text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed"
              style={{ animationDelay: '160ms' }}
            >
              Create an IUBAT assignment cover page or lab report cover page in minutes. Add your course and student details, preview the A4 layout, then export a print-ready PDF or PNG.
            </p>

            <div
              className="animate-fade-up mt-8 flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center gap-3"
              style={{ animationDelay: '240ms' }}
            >
              <button type="button" onClick={onSelectClassic} className="inline-flex justify-center items-center gap-2 px-6 py-3.5 min-h-12 rounded-xl text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 shadow-lg shadow-emerald-950/15 transition-all hover:-translate-y-0.5 cursor-pointer">
                Create a cover page <ArrowRight className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => onNavigate('support')} className="inline-flex justify-center items-center gap-2 px-5 py-3.5 min-h-12 rounded-xl text-sm font-semibold text-slate-700 bg-white/90 hover:bg-white border border-slate-200 shadow-sm transition-colors cursor-pointer">
                Explore the project
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-700" /> Exact A4 output</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="w-4 h-4 text-emerald-700" /> Your data stays on your device</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[30rem] lg:max-w-none">
            <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-emerald-900/[0.06] rotate-2" />
            <div className="relative rounded-[1.5rem] border border-white bg-white/90 p-3 sm:p-4 shadow-[0_24px_80px_-32px_rgba(15,60,40,.34)] backdrop-blur">
              <div className="flex items-center justify-between px-2 pb-3">
                <span className="text-xs font-semibold tracking-wide text-slate-500">LIVE DOCUMENT PREVIEW</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> A4</span>
              </div>
              <div className="relative overflow-hidden rounded-xl bg-[#e9eeeb] p-4 sm:p-6">
                <div className="mx-auto w-full max-w-[17rem] aspect-[210/297] overflow-hidden bg-white shadow-xl ring-1 ring-slate-900/10">
                  <div className="origin-top-left pointer-events-none" style={{ width: '794px', height: '1123px', transform: 'scale(.32)' }}>
                    <CoverPagePreview data={DEFAULT_COVER_DATA} />
                  </div>
                </div>
                <div className="absolute bottom-5 left-5 rounded-xl border border-white/70 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur sm:bottom-7 sm:left-7">
                  <div className="flex items-center gap-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800"><FileCheck2 className="h-4 w-4" /></div><div><p className="text-[11px] font-bold text-slate-800">Print-ready</p><p className="text-[10px] text-slate-500">PDF or PNG export</p></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cover Page Style Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.18em] text-emerald-800 mb-2">Templates</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Choose an IUBAT cover page template
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Click the available style to open the live A4 editor. More styles
              are on the way!
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
            1 Active Style • 3 Coming Soon
          </span>
        </div>

        <div className="grid grid-cols-1 min-[520px]:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* ACTIVE STYLE: Classic IUBAT */}
          <button
            type="button"
            onClick={onSelectClassic}
            className="group text-left bg-white rounded-2xl border border-emerald-700/25 shadow-sm hover:shadow-xl hover:shadow-emerald-900/10 hover:-translate-y-1 hover:border-emerald-600 transition-all overflow-hidden flex flex-col cursor-pointer"
          >
            {/* Scaled live A4 thumbnail */}
            <div className="relative w-full aspect-[210/297] bg-[#edf2ee] overflow-hidden border-b border-slate-200 flex items-center justify-center">
              <div
                className="pointer-events-none origin-top-left absolute top-0 left-0"
                style={{
                  width: '794px',
                  height: '1123px',
                  transform: 'scale(0.31)',
                }}
              >
                <CoverPagePreview data={DEFAULT_COVER_DATA} />
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-emerald-950/0 group-hover:bg-emerald-950/15 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-lg">
                  Use This Style
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Available pill */}
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-600 text-white shadow-xs">
                <CheckCircle2 className="w-3 h-3" />
                Available
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  Classic IUBAT
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Standard green border, official logo & watermark, single or
                  group table.
                </p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
                <span>Open Editor</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>

          {/* BLURRED COMING SOON STYLES */}
          {COMING_SOON_STYLES.map((style) => (
            <div
              key={style.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col"
            >
              {/* Blurred miniature placeholder */}
              <div className="relative w-full aspect-[210/297] bg-slate-100 overflow-hidden border-b border-slate-200 p-4 flex items-center justify-center">
                <div
                  className={`w-full h-full bg-white p-4 flex flex-col items-center justify-between blur-[3.5px] opacity-75 select-none pointer-events-none ${style.borderStyle}`}
                  aria-hidden="true"
                >
                  <div className="w-full flex flex-col items-center gap-2 pt-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-200" />
                    <div className={`h-2.5 w-3/4 rounded ${style.accent}`} />
                    <div className="h-2 w-1/2 rounded bg-slate-300" />
                  </div>
                  <div className="w-full flex flex-col items-center gap-1.5">
                    <div className="h-3 w-2/3 rounded bg-slate-800/80" />
                    <div className="h-2 w-4/5 rounded bg-slate-400" />
                    <div className="h-2 w-3/5 rounded bg-slate-300" />
                  </div>
                  <div className="w-4/5 space-y-1.5">
                    <div className="h-2 w-1/2 mx-auto rounded bg-slate-700" />
                    <div className="h-10 w-full rounded border border-slate-300 bg-slate-100" />
                  </div>
                  <div className="h-2 w-1/2 rounded bg-slate-400 mb-2" />
                </div>

                {/* Frosted Coming Soon overlay */}
                <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px] flex flex-col items-center justify-center p-4 text-center">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 text-slate-800 text-xs font-bold shadow-md border border-slate-200">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Coming Soon
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-700">{style.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{style.tag}</p>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    In progress
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('support')}
                    className="text-emerald-700 hover:underline font-medium cursor-pointer"
                  >
                    Suggest style
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="mb-7 max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[.18em] text-emerald-800 mb-2">Simple by design</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">From details to download in three steps</h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              { n: '01', title: 'Choose your format', text: 'Start an assignment or lab report cover page.' },
              { n: '02', title: 'Enter your details', text: 'Add course, instructor, and student information while the preview updates.' },
              { n: '03', title: 'Export and submit', text: 'Save a print-ready A4 PDF or download a PNG.' },
            ].map((step) => <li key={step.n} className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-[0_4px_16px_-14px_rgba(15,23,42,.35)]">
              <span className="text-xs font-bold tracking-widest text-emerald-700">{step.n}</span>
              <h3 className="mt-3 text-base font-bold text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>)}
          </ol>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Exact A4 Print & PDF Output
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Locked to 210mm × 297mm A4 with overflow detection and individual
              font size & boldness controls.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Single & Group Table Modes
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Switch effortlessly between individual submissions and formatted
              group tables with optional class SL / roll numbers.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Zero Backend, 100% Private
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Your name, ID, and course info never leave your device—auto-saved
              only in your browser&apos;s local storage.
            </p>
          </div>
        </div>
      </section>

      {/* SEO Quick Links & FAQ Section */}
      <section className="border-t border-slate-200/70 bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 space-y-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/60 p-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Quick-Launch IUBAT Cover Page Makers
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Supports BCSE, BEEE, BCE, BSME, BBA, BAEcon, BSAg, BTHM, BSN,
                and BA in English at International University of Business
                Agriculture and Technology.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href="/assignment-cover-page"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('assignment')
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
              >
                Assignment Cover Page
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="/lab-report-cover-page"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('lab')
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-emerald-900 bg-white border border-emerald-200 hover:bg-emerald-100/60 transition-colors"
              >
                Lab Report Cover Page
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900 text-sm">
                How do I make an IUBAT assignment or lab report cover page?
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Open the Classic IUBAT editor, select Assignment or Lab Report,
                fill in your topic, course code, instructor details, and
                student/group info, then click Save as PDF.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900 text-sm">
                Can I make a group assignment cover page?
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Yes. Switch Submitted By to Group (Table) mode to add or remove
                student rows with Name, ID, and optional Class SL / Roll Number.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-slate-900 text-sm">
                Is it free and formatted for A4 printing?
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Yes, 100% free with no sign-up. Every cover page is locked to
                exact 210mm × 297mm A4 dimensions for clean printing and PDF
                submission.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
