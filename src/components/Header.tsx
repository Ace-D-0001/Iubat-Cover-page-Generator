import React from 'react'
import { HeartHandshake, Home, PenTool } from 'lucide-react'
import { PageRoute, SITE_CONFIG } from '../config/site'

interface HeaderProps {
  currentPage: PageRoute
  onNavigate: (page: PageRoute) => void
  editorActions?: React.ReactNode
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  editorActions,
}) => {
  const navItems: Array<{
    id: PageRoute
    label: string
    icon: React.ReactNode
  }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'editor', label: 'Editor', icon: <PenTool className="w-4 h-4" /> },
    {
      id: 'support',
      label: 'Support',
      icon: <HeartHandshake className="w-4 h-4" />,
    },
  ]

  return (
    <header className="no-print sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/70 shadow-[0_3px_16px_-14px_rgba(15,23,42,.55)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 shadow-xs ring-1 ring-slate-200/80 group-hover:scale-105 transition-transform">
            <img
              src="/site-logo.jpg"
              alt="IUBAT Cover Page Logo"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div className="min-w-0">
            <span className="block text-sm sm:text-base font-bold tracking-tight text-slate-950 truncate leading-tight">
              {SITE_CONFIG.appName}
            </span>
            <span className="hidden sm:block text-[11px] text-slate-500 leading-tight">
              A simpler way to make your cover page
            </span>
          </div>
        </button>

        {/* Center Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex shrink-0 items-center gap-0.5 sm:gap-1 bg-[#f1f4f1] p-1 rounded-xl border border-slate-200/80"
        >
          {navItems.map((item) => {
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                title={item.label}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-emerald-700 shadow-xs ring-1 ring-slate-900/5'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {item.icon}
                <span className="hidden min-[390px]:inline">{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right slot: Editor actions when on editor, or quick CTA on other pages */}
        {currentPage === 'editor' && editorActions ? (
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {editorActions}
          </div>
        ) : (
          <div className="hidden md:flex items-center shrink-0">
            <span className="hidden xl:inline-flex items-center mr-4 rounded-full border border-emerald-900/10 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-semibold text-emerald-900">
              A4 · PDF · PNG
            </span>
            <button
              type="button"
              onClick={() =>
                onNavigate(currentPage === 'support' ? 'editor' : 'support')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 shadow-sm transition-colors cursor-pointer"
            >
              {currentPage === 'support' ? 'Open the editor' : 'Give feedback'}
            </button>
          </div>
        )}
      </div>

      {/* Mobile editor action bar */}
      {currentPage === 'editor' && editorActions && (
        <div className="md:hidden border-t border-slate-100 bg-slate-50/90 px-3 py-2 flex items-center gap-2 overflow-x-auto">
          {editorActions}
        </div>
      )}
    </header>
  )
}
