import React from 'react'
import { ExternalLink } from 'lucide-react'
import { PAGES, SITE_CONFIG } from '../config/site'
import { FaqList } from './FaqList'
import { Navigate, RouteLink } from './RouteLink'

export const SupportPage: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => (
  <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
    <h1 className="font-display text-4xl font-bold tracking-tight text-forest sm:text-5xl">
      Help and feedback
    </h1>
    <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-700">
      Answers for the usual problems, and a way to get your department’s cover page added.
    </p>

    <section className="mt-10 rounded-lg bg-forest p-6 text-white sm:p-9">
      <h2 className="font-display text-2xl font-bold">Send in a cover page design</h2>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-white/85">
        Share a link to a Google Doc, Word file, PDF or photo of the format your department or
        teacher uses. Remove names and IDs first. Ideas for new features are welcome too.
      </p>
      <a
        href={SITE_CONFIG.submitTemplateUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-flex h-12 items-center gap-2 rounded-md bg-marker px-5 font-bold text-forest hover:bg-[#ffe26b]"
      >
        Open the form <ExternalLink className="h-4 w-4" />
      </a>
    </section>

    <section className="mt-14">
      <h2 className="mb-5 font-display text-2xl font-bold tracking-tight text-forest">
        Saving and printing
      </h2>
      <FaqList faqs={PAGES.support.faqs!} />
    </section>

    <section className="mt-14">
      <h2 className="font-display text-2xl font-bold tracking-tight text-forest">Support the project</h2>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-slate-700">
        <a className="inline-block py-2 font-semibold text-leaf underline underline-offset-4" href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer">
          Star it on GitHub
        </a>
        , share it with your section, or build something similar and open-source it. You can also
        offer me a cha. I will accept it!
      </p>
      <RouteLink to="editor" onNavigate={onNavigate} className="mt-6 inline-flex h-12 items-center rounded-md bg-leaf px-5 font-semibold text-white hover:bg-forest">
        Back to the editor
      </RouteLink>
    </section>
  </main>
)
