import React from 'react'
import { EDITOR_ROUTES, PageRoute } from '../config/site'
import { Navigate, RouteLink } from './RouteLink'

interface HeaderProps {
  currentPage: PageRoute
  onNavigate: Navigate
  editorActions?: React.ReactNode
}

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate, editorActions }) => {
  const inEditor = EDITOR_ROUTES.includes(currentPage)
  const items: Array<{ id: PageRoute; label: string; active: boolean }> = [
    { id: 'home', label: 'Designs', active: currentPage === 'home' },
    { id: 'editor', label: 'Editor', active: inEditor },
    { id: 'studio', label: 'Studio', active: false },
    { id: 'support', label: 'Help', active: currentPage === 'support' },
  ]

  return (
    <header style={{ viewTransitionName: 'site-header' }}
      className="no-print sticky top-0 z-30 border-b border-forest/15 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 max-[379px]:gap-1 max-[379px]:px-3 sm:px-6">
        <RouteLink to="home" onNavigate={onNavigate} className="flex min-w-0 items-center gap-2.5 max-[379px]:gap-2">
          <img src="/site-logo-96.png" alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-lg" />
          <span className="truncate font-display text-lg max-[379px]:text-base font-bold tracking-tight text-forest">
            IUBAT Cover<span className="max-[379px]:hidden"> Page</span>
          </span>
        </RouteLink>

        <div className="flex items-center gap-2 lg:gap-6">
          <nav aria-label="Main" className="flex items-center">
            {items.map((item) => (
              <RouteLink
                key={item.id}
                to={item.id}
                onNavigate={onNavigate}
                aria-current={item.active ? 'page' : undefined}
                className={`flex h-16 items-center border-b-[3px] px-2 pt-[3px] text-sm font-semibold max-[379px]:px-1.5 sm:px-3.5 ${
                  item.active
                    ? 'border-leaf text-forest'
                    : 'border-transparent text-slate-600 hover:text-forest'
                } ${item.id === 'home' ? 'hidden min-[460px]:flex' : ''}`}
              >
                {item.label}
              </RouteLink>
            ))}
          </nav>
          {editorActions && <div className="hidden items-center gap-2 lg:flex">{editorActions}</div>}
        </div>
      </div>
    </header>
  )
}
