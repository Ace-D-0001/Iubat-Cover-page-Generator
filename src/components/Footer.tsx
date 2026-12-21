import React from 'react'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { PageRoute, SITE_CONFIG } from '../config/site'

interface FooterProps {
  onNavigate: (page: PageRoute) => void
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const linkClass = 'text-sm text-white/70 hover:text-white transition-colors cursor-pointer'
  return (
    <footer className="no-print mt-auto border-t border-emerald-950/10 bg-[#102a22] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-9 items-start">
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <img src="/site-logo.jpg" alt="" className="w-9 h-9 rounded-xl object-cover shadow ring-1 ring-white/20" />
              <span className="font-bold tracking-tight text-white text-base">{SITE_CONFIG.appName} Generator</span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-emerald-50/65">
              A free cover page maker for IUBAT students. Fill in your details, check the live A4 preview, and download a polished file for your assignment or lab report.
            </p>
            <div className="inline-flex items-start gap-2.5 rounded-xl bg-white/[0.06] border border-white/10 px-3.5 py-2.5 text-xs text-emerald-50/80 max-w-lg">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <p className="leading-relaxed"><strong className="text-white">Private by design.</strong> Your cover page details are saved in this browser and are not sent to an app backend.</p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[.16em] text-emerald-200/60">Explore</h2>
            <ul className="space-y-2.5">
              <li><button type="button" onClick={() => onNavigate('home')} className={linkClass}>Home & templates</button></li>
              <li><button type="button" onClick={() => onNavigate('editor')} className={linkClass}>Create a cover page</button></li>
              <li><button type="button" onClick={() => onNavigate('support')} className={linkClass}>Support & feedback</button></li>
            </ul>
          </nav>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[.16em] text-emerald-200/60">Community</h2>
            <ul className="space-y-2.5">
              <li><a href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer" className={`${linkClass} inline-flex items-center gap-1.5`}>GitHub repository <ArrowUpRight className="w-3.5 h-3.5" /></a></li>
              <li><a href={SITE_CONFIG.submitTemplateUrl} target="_blank" rel="noreferrer" className={`${linkClass} inline-flex items-center gap-1.5`}>Suggest a template <ArrowUpRight className="w-3.5 h-3.5" /></a></li>
            </ul>
          </div>
        </div>

        <div className="mt-9 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-white/45">
          <p>Independent student project. Not affiliated with IUBAT administration.</p>
          <p>© {new Date().getFullYear()} {SITE_CONFIG.appName} · Built for students</p>
        </div>
      </div>
    </footer>
  )
}
