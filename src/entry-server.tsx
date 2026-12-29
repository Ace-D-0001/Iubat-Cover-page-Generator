import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { PageRoute } from './config/site.ts'

export { SAMPLES } from './config/samples.ts'
export { PAGES, SITE_URL, structuredData } from './config/site.ts'

export const render = (route: PageRoute) => renderToString(<App initialRoute={route} />)
