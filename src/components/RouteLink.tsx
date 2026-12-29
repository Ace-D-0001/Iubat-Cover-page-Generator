import React from 'react'
import { PageRoute, ROUTE_PATHS } from '../config/site'

export type Navigate = (page: PageRoute) => void

/** A real link (crawlable, opens in a new tab) that navigates without reloading. */
export const RouteLink: React.FC<
  { to: PageRoute; onNavigate: Navigate } & Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    'href'
  >
> = ({ to, onNavigate, onClick, ...rest }) => (
  <a
    {...rest}
    href={ROUTE_PATHS[to]}
    onClick={(e) => {
      onClick?.(e)
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      e.preventDefault()
      onNavigate(to)
    }}
  />
)
