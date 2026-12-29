import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { CoverPagePreview } from '../components/CoverPagePreview'
import { CoverPageData } from '../types/coverPage'
import {
  El, LOGO, PAGE_H, PAGE_W, Page, emptyPage, makeImage, makeShape, makeTable, makeText, textToHtml,
} from './model'

// Drawing one pixel reads any CSS colour format, oklch() included.
let pixel: CanvasRenderingContext2D | null = null
function toHex(css: string): string {
  pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = css
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
  if (a < 8) return 'transparent'
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}
const fontName = (family: string) =>
  /inter/i.test(family) ? 'Inter' : /familjen/i.test(family) ? 'Familjen Grotesk' : 'Times'

/** Text of one paragraph as clean HTML, keeping bold parts and line breaks. */
function inlineHtml(node: Element, parentBold: boolean, preLine: boolean): string {
  let out = ''
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? ''
      out += textToHtml(preLine ? text : text.replace(/\s+/g, ' '))
    } else if (child instanceof Element) {
      if (child.tagName === 'BR') {
        out += '<br>'
        return
      }
      const cs = getComputedStyle(child)
      const bold = Number(cs.fontWeight) >= 600
      const gap = parseFloat(cs.marginLeft) > 2 ? '&nbsp; ' : ''
      const inner = inlineHtml(child, bold, preLine)
      out += gap + (bold && !parentBold ? `<b>${inner}</b>` : inner) + (gap ? ' &nbsp;' : '')
    }
  })
  return out
}

function domToPage(sheet: HTMLElement): Page {
  const page = emptyPage()
  const origin = sheet.getBoundingClientRect()
  const shapes: El[] = []
  const content: El[] = []

  const walk = (el: Element) => {
    const cs = getComputedStyle(el)
    if (cs.display === 'none') return
    const r = el.getBoundingClientRect()
    const box = { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }

    if (el instanceof HTMLImageElement) {
      const opacity = Number(cs.opacity)
      if (opacity < 0.4) {
        page.watermark = opacity
        return
      }
      const ratio = (el.naturalWidth || 1) / (el.naturalHeight || 1)
      const w = Math.min(box.w, box.h * ratio)
      const h = w / ratio
      const src = el.getAttribute('src') ?? LOGO
      content.push(makeImage(src, { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h }))
      return
    }

    // A plain grid becomes one editable table. Layout tables are split into parts.
    if (el instanceof HTMLTableElement && !el.querySelector('td p, td table, td div')) {
      const rows = [...el.rows]
      const headRow = !!el.tHead
      const headCol = !headRow && !!el.querySelector('tbody th')
      const sample = (el.tBodies[0]?.rows[0] ?? rows[0]).cells
      const cell = sample[headCol ? 1 : 0]
      const c = getComputedStyle(cell)
      const line = parseFloat(c.fontSize) * 1.35
      const textCell = headRow && rows[0].cells.length > 2 ? sample[1] : cell
      content.push(
        makeTable(rows.map((row) => [...row.cells].map((x) => x.textContent ?? '')), {
          ...box,
          cols: [...rows[0].cells].map((x) => x.getBoundingClientRect().width / box.w),
          font: fontName(c.fontFamily), size: parseFloat(c.fontSize), color: toHex(c.color),
          bold: Number(c.fontWeight) >= 600, headRow, headCol,
          align: (getComputedStyle(textCell).textAlign.replace('start', 'left') as 'left') || 'left',
          headFill: headRow ? toHex(getComputedStyle(rows[0]).backgroundColor) : 'transparent',
          line: toHex(c.borderTopColor),
          pad: Math.max(1, Math.min(14, (rows[rows.length - 1].getBoundingClientRect().height - line) / 2 - 1)),
        }),
      )
      return
    }

    // Boxes, rules and the page frame
    if (el !== sheet) {
      const fill = toHex(cs.backgroundColor)
      const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((s) => ({
        w: cs[`border${s}Style`] === 'none' ? 0 : parseFloat(cs[`border${s}Width`]),
        c: toHex(cs[`border${s}Color`]),
      }))
      const [t, right, b, l] = sides
      if (sides.every((s) => s.w > 0)) {
        if (box.w > PAGE_W * 0.8 && box.h > PAGE_H * 0.8) {
          const double = cs.borderTopStyle === 'double'
          page.border = { style: double ? 'double' : 'single', color: t.c, width: double ? 2 : t.w, margin: Math.round(box.x) }
        } else {
          shapes.push(makeShape({ ...box, fill, stroke: t.c, strokeWidth: t.w }))
        }
      } else {
        if (fill !== 'transparent') shapes.push(makeShape({ ...box, fill, strokeWidth: 0, stroke: 'transparent' }))
        const rule = (w: number, c: string, y: number) =>
          w && shapes.push(makeShape({ shape: 'line', x: box.x, y, w: box.w, h: w, stroke: c, strokeWidth: w }))
        rule(t.w, t.c, box.y)
        rule(b.w, b.c, box.y + box.h - b.w)
        const upright = (w: number, c: string, x: number) =>
          w && shapes.push(makeShape({ x, y: box.y, w, h: box.h, fill: c, strokeWidth: 0, stroke: 'transparent' }))
        upright(l.w, l.c, box.x)
        upright(right.w, right.c, box.x + box.w - right.w)
      }
    }

    const kids = [...el.children]
    const isText =
      !!el.textContent?.trim() &&
      kids.every((k) => k.tagName === 'BR' || getComputedStyle(k).display === 'inline')
    if (isText) {
      const bold = Number(cs.fontWeight) >= 600
      let html = inlineHtml(el, bold, cs.whiteSpace === 'pre-line').trim()
      if (cs.textTransform === 'uppercase') html = textToHtml((el.textContent ?? '').toUpperCase())
      const size = parseFloat(cs.fontSize)
      const px = (v: string) => parseFloat(v) || 0
      const align = cs.textAlign === 'center' ? 'center' : cs.textAlign === 'right' ? 'right' : 'left'
      const extra = 8 // room so rounding never adds a line break
      content.push(
        makeText(html, {
          x: box.x + px(cs.paddingLeft) - (align === 'center' ? extra / 2 : 0),
          y: box.y + px(cs.paddingTop) + px(cs.borderTopWidth),
          w: box.w - px(cs.paddingLeft) - px(cs.paddingRight) + extra,
          h: box.h - px(cs.paddingTop) - px(cs.paddingBottom),
          font: fontName(cs.fontFamily), size, color: toHex(cs.color), bold, align,
          italic: cs.fontStyle === 'italic', underline: cs.textDecorationLine.includes('underline'),
          lineHeight: cs.lineHeight === 'normal' ? 1.2 : Math.round((parseFloat(cs.lineHeight) / size) * 100) / 100,
          spacing: cs.letterSpacing === 'normal' ? 0 : Math.round(parseFloat(cs.letterSpacing) * 100) / 100,
        }),
      )
      return
    }
    kids.forEach(walk)
  }
  walk(sheet)
  const round = (e: El): El => ({
    ...e, x: Math.round(e.x * 2) / 2, y: Math.round(e.y * 2) / 2, w: Math.round(e.w * 2) / 2, h: Math.max(0.5, Math.round(e.h * 2) / 2),
  })
  page.els = [...shapes, ...content].map(round)
  return page
}

/** Turn a filled-in cover design into a page of separate, movable pieces. */
export async function coverToPage(data: CoverPageData): Promise<Page> {
  await Promise.all(
    ['400 16px Tinos', '700 16px Tinos', "400 16px 'Inter Variable'", "700 16px 'Inter Variable'"].map((f) =>
      document.fonts.load(f).catch(() => []),
    ),
  )
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-10000px;top:0'
  document.body.append(host)
  const root = createRoot(host)
  try {
    flushSync(() => root.render(<CoverPagePreview data={data} />))
    await Promise.all([...host.querySelectorAll('img')].map((img) => img.decode().catch(() => {})))
    return domToPage(host.firstElementChild as HTMLElement)
  } finally {
    root.unmount()
    host.remove()
  }
}
