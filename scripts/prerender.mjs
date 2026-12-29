// Runs after `vite build`. Writes a finished HTML file for every page, so search
// engines get the right title, description and text for each URL without running
// JavaScript. Also writes sitemap.xml and 404.html. Page content: src/config/site.ts
import { readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const dist = resolve('dist')
const { PAGES, SAMPLES, SITE_URL, render, structuredData } = await import(
  pathToFileURL(resolve('dist-ssr/entry-server.js')).href
)
// Ask for the two main fonts early, so text settles sooner on slow connections.
const assets = await readdir(resolve(dist, 'assets'))
const preload = [/^familjen-grotesk-latin-wght-normal/, /^inter-latin-wght-normal/]
  .map((name) => assets.find((a) => name.test(a)))
  .filter(Boolean)
  .map((a) => `<link rel="preload" href="/assets/${a}" as="font" type="font/woff2" crossorigin />`)
const template = (await readFile(resolve(dist, 'index.html'), 'utf8')).replace(
  '<!--seo-->',
  `${preload.join('\n    ')}\n    <!--seo-->`,
)
const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function head(route, page) {
  const url = SITE_URL + page.path
  const title = esc(page.title)
  const description = esc(page.description)
  const image = `${SITE_URL}/og-image.jpg`
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="IUBAT Cover Page Generator" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="IUBAT cover page designs made with the generator" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...structuredData(route).map(
      (d) =>
        `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`,
    ),
  ].join('\n    ')
}

const fill = (seo, app) =>
  template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => seo)
    .replace('<!--app-->', () => app)

for (const [route, page] of Object.entries(PAGES)) {
  const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`
  await writeFile(resolve(dist, file), fill(head(route, page), render(route)))
  console.log(`prerendered ${page.path}`)
}

await writeFile(
  resolve(dist, '404.html'),
  template
    .replace(
      /<!--seo-->[\s\S]*?<!--\/seo-->/,
      '<title>Page not found | IUBAT Cover Page Generator</title><meta name="robots" content="noindex" />',
    )
    .replace(/<script type="module"[\s\S]*?<\/script>/, '')
    .replace(
      '<!--app-->',
      '<main style="max-width:36rem;margin:18vh auto;padding:0 1.25rem"><h1 style="font-size:2rem;font-weight:700">This page does not exist</h1><p style="margin:1rem 0">The address may be old or mistyped.</p><a href="/" style="text-decoration:underline">Go to the IUBAT cover page generator</a></main>',
    ),
)

const urls = Object.values(PAGES)
  .filter((p) => !p.noindex)
  .map((p) => {
    const images =
      p.path === PAGES.samples.path
        ? SAMPLES.map((s) => `\n    <image:image><image:loc>${SITE_URL}/samples/${s.file}.jpg</image:loc></image:image>`).join('')
        : ''
    return `  <url>\n    <loc>${SITE_URL}${p.path}</loc>${images}\n  </url>`
  })
  .join('\n')
await writeFile(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`,
)
await rm(resolve('dist-ssr'), { recursive: true, force: true })
