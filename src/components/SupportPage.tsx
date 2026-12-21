import React from 'react'
import {
  Code2,
  ExternalLink,
  FilePlus2,
  Heart,
  Lightbulb,
  Star,
  UtensilsCrossed,
} from 'lucide-react'
import { PageRoute, SITE_CONFIG } from '../config/site'

interface SupportPageProps {
  onNavigate: (page: PageRoute) => void
}

export const SupportPage: React.FC<SupportPageProps> = ({ onNavigate }) => {
  return (
    <div className="flex-1">
      {/* Header Banner */}
      <section className="bg-[#f3f7f3] border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-14 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-200 px-3.5 py-1 text-xs font-semibold text-emerald-800 mb-4">
            <Heart className="w-3.5 h-3.5" />
            Community-Driven & Open Source
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Help improve the generator
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Have a department cover page, a sample document, or an idea for a useful feature? Share it with the community and help make this tool better for IUBAT students.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
        {/* Submit Templates & Ideas Box */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-emerald-700 font-semibold text-xs uppercase tracking-wider">
                <Lightbulb className="w-4 h-4" />
                Submit Templates, Docs & Styles
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Got a Doc Link, Template, or Style Idea?
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Send us links to Google Docs, Word (`.docx`) files, PDFs, or
                screenshots of department-specific cover pages (Assignment, Lab
                Report, Project, Thesis, Internship, etc.) and any features
                you&apos;d love to see added.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
              <a
                href={SITE_CONFIG.submitTemplateUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                Submit Doc / Template Link
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={SITE_CONFIG.suggestFeatureUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Suggest a Feature / Style
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* Community contributions */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Give back to the community
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              The generator is free to use. You can help by sharing a template, suggesting an improvement, or supporting the open-source project.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 1. Submit other templates */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <FilePlus2 className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">01</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Submit Other Templates
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Share cover page templates, doc links, or lab report layouts
                  from your department so we can add more styles for everyone.
                </p>
              </div>
              <a
                href={SITE_CONFIG.submitTemplateUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Submit a template
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* 2. Star on GitHub */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-amber-300 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Star className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">02</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Give a Star on GitHub
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Drop a star on our GitHub repository! It takes 2 seconds and
                  helps other students discover the project.
                </p>
              </div>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
              >
                Star on GitHub
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* 3. Offer me a Cha (I will accept it!) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-amber-300 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">03</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-slate-900">
                    Offer Me a Cha
                  </h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    I will accept it!
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  You&apos;re always welcome to offer me a cup of Cha as a
                  thank-you—I will gladly accept it!
                </p>
              </div>
              <a
                href={SITE_CONFIG.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline"
              >
                Say hi on GitHub
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* 4. Do something similar open-source */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:border-indigo-300 transition-colors flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400">04</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Build Something Similar & Open-Source It
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Pay it forward! Build a useful tool, template, or study helper
                  for fellow students and release it as open source.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('editor')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline self-start cursor-pointer"
              >
                Back to Cover Page Editor
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[.16em] text-emerald-800">Quick answers</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Common questions</h2>
          <div className="mt-4 divide-y divide-slate-100">
            <details className="group py-3 first:pt-0">
              <summary className="cursor-pointer list-none pr-6 text-sm font-semibold text-slate-800 marker:hidden">How do I save a PDF?</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">Open the editor and choose “Save as PDF”. In the print dialog, select “Save as PDF” as the destination and keep the paper size set to A4.</p>
            </details>
            <details className="group py-3">
              <summary className="cursor-pointer list-none pr-6 text-sm font-semibold text-slate-800 marker:hidden">Where are my details saved?</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">Your entries are saved in this browser’s local storage so you can return to your draft. They are not sent to an app backend. Clearing browser data removes the saved draft.</p>
            </details>
            <details className="group py-3 last:pb-0">
              <summary className="cursor-pointer list-none pr-6 text-sm font-semibold text-slate-800 marker:hidden">Can I make a group cover page?</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">Yes. In the editor, switch “Submitted By” to Group and add a row for each student. The preview updates as you edit the list.</p>
            </details>
          </div>
        </section>
      </div>
    </div>
  )
}
