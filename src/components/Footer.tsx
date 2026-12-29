import React from 'react'
import { COVER_ROUTES, PAGES, SITE_CONFIG } from '../config/site'
import { Navigate, RouteLink } from './RouteLink'

export const Footer: React.FC<{ onNavigate: Navigate }> = ({ onNavigate }) => {
  const link = 'inline-block py-2 text-white/80 hover:text-white hover:underline underline-offset-4'
  return (
    <footer className="no-print mt-auto bg-forest text-white max-lg:[.has-export-bar_&]:pb-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-bold">IUBAT Cover Page Generator</p>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-white/75">
            A free, independent project by a student, for students. It is not affiliated with or
            endorsed by IUBAT. Your details stay in your browser.
          </p>
        </div>
        <nav aria-label="Cover pages" className="text-sm">
          <p className="font-semibold">Make a page</p>
          <ul className="mt-1.5">
            {COVER_ROUTES.map((r) => (
              <li key={r}>
                <RouteLink to={r} onNavigate={onNavigate} className={link}>{PAGES[r].name}</RouteLink>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Project" className="text-sm">
          <p className="font-semibold">Project</p>
          <ul className="mt-1.5">
            <li><RouteLink to="support" onNavigate={onNavigate} className={link}>Help and feedback</RouteLink></li>
            <li><a className={link} href={SITE_CONFIG.submitTemplateUrl} target="_blank" rel="noreferrer">Send in a cover design</a></li>
            <li><a className={link} href={SITE_CONFIG.githubUrl} target="_blank" rel="noreferrer">Source code on GitHub</a></li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
