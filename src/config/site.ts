export type PageRoute = 'home' | 'editor' | 'assignment' | 'lab' | 'support'

export const SITE_URL = 'https://iubat-cover-page-generator.vercel.app'

export const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '/',
  editor: '/editor',
  assignment: '/assignment-cover-page',
  lab: '/lab-report-cover-page',
  support: '/support',
}

export const SITE_CONFIG = {
  appName: 'IUBAT Cover Page',
  siteUrl: SITE_URL,
  githubUrl: 'https://github.com/Ace-D-0001/Iubat-Cover-page-Generator',
  submitTemplateUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSfY8S5wBYMw34Dw5irALcR0KWg6dI6RjKGcKOcsFce_duFiXw/viewform?usp=publish-editor',
  suggestFeatureUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSfY8S5wBYMw34Dw5irALcR0KWg6dI6RjKGcKOcsFce_duFiXw/viewform?usp=publish-editor',
} as const
