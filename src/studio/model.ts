import { CoverPageData, formatDisplayDate } from '../types/coverPage'
import { dateRows, headingText, teacherLines } from '../components/covers/shared'

export const PAGE_W = 794
export const PAGE_H = 1123
export const LOGO = '/iubat-logo.png'

interface Base {
  id: string
  x: number
  y: number
  w: number
  h: number
  rot: number
  opacity: number
  locked?: boolean
  group?: string
}
export interface TextEl extends Base {
  type: 'text'
  /** Only b, i, u and br. Always passed through cleanHtml. */
  html: string
  font: string
  size: number
  color: string
  bold: boolean
  italic: boolean
  underline: boolean
  align: 'left' | 'center' | 'right'
  lineHeight: number
  spacing: number
}
export interface ImageEl extends Base {
  type: 'image'
  src: string
}
export type Dash = 'solid' | 'dashed' | 'dotted' | 'double'
export interface ShapeEl extends Base {
  type: 'shape'
  shape: 'rect' | 'ellipse' | 'line'
  fill: string
  stroke: string
  strokeWidth: number
  radius: number
  dash: Dash
}
export interface TableEl extends Base {
  type: 'table'
  cells: string[][]
  cols: number[]
  font: string
  size: number
  color: string
  bold: boolean
  align: 'left' | 'center' | 'right'
  headRow: boolean
  headCol: boolean
  headFill: string
  line: string
  pad: number
}
export type El = TextEl | ImageEl | ShapeEl | TableEl

export type BorderStyle =
  | 'none' | 'single' | 'double' | 'triple' | 'dashed' | 'rounded' | 'roundedDouble'
  | 'concave' | 'corners' | 'crossed' | 'certificate' | 'logo'

export const BORDERS: Array<{ id: BorderStyle; name: string }> = [
  { id: 'none', name: 'None' },
  { id: 'single', name: 'Single' },
  { id: 'double', name: 'Double' },
  { id: 'triple', name: 'Triple' },
  { id: 'dashed', name: 'Dashed' },
  { id: 'rounded', name: 'Rounded' },
  { id: 'roundedDouble', name: 'Soft double' },
  { id: 'concave', name: 'Scooped' },
  { id: 'corners', name: 'Corners' },
  { id: 'crossed', name: 'Crossed' },
  { id: 'certificate', name: 'Certificate' },
  { id: 'logo', name: 'Logo colours' },
]

export interface Page {
  id: string
  bg: string
  border: { style: BorderStyle; color: string; width: number; margin: number }
  watermark: number
  els: El[]
}
export interface Doc {
  v: 1
  name: string
  pages: Page[]
}

export const FONTS: Array<{ name: string; css: string }> = [
  { name: 'Times', css: "Tinos, 'Times New Roman', serif" },
  { name: 'Garamond', css: "'EB Garamond Variable', Garamond, serif" },
  { name: 'Inter', css: "'Inter Variable', Arial, sans-serif" },
  { name: 'Poppins', css: 'Poppins, Arial, sans-serif' },
  { name: 'Familjen Grotesk', css: "'Familjen Grotesk Variable', Arial, sans-serif" },
  { name: 'Courier', css: "'Courier Prime', 'Courier New', monospace" },
  { name: 'বাংলা (Hind Siliguri)', css: "'Hind Siliguri', sans-serif" },
]
export const fontCss = (name: string) => (FONTS.find((f) => f.name === name) ?? FONTS[0]).css

export const SWATCHES = [
  '#000000', '#374151', '#9ca3af', '#ffffff', '#1b5e20', '#2b9926',
  '#0b6b2a', '#d3202a', '#f2d21b', '#1e3a8a', '#7c2d12', 'transparent',
]

let counter = 0
export const uid = () =>
  `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const emptyPage = (): Page => ({
  id: uid(),
  bg: '#ffffff',
  border: { style: 'none', color: '#1b5e20', width: 2, margin: 40 },
  watermark: 0,
  els: [],
})

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
export const textToHtml = (s: string) => esc(s).replace(/\n/g, '<br>')

/** Rebuild HTML from scratch, keeping only bold, italic, underline and line breaks. */
export function cleanHtml(html: string): string {
  const body = new DOMParser().parseFromString(html, 'text/html').body
  let out = ''
  const walk = (node: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        out += esc(child.textContent ?? '').replace(/\n/g, ' ')
        return
      }
      if (!(child instanceof Element)) return
      const tag = child.tagName
      if (tag === 'BR') {
        out += '<br>'
        return
      }
      if (tag === 'SCRIPT' || tag === 'STYLE') return
      const keep = ({ B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u' } as Record<string, string>)[tag]
      const block = tag === 'DIV' || tag === 'P'
      if (block && out && !out.endsWith('<br>')) out += '<br>'
      if (keep) out += `<${keep}>`
      walk(child)
      if (keep) out += `</${keep}>`
    })
  }
  walk(body)
  return out.replace(/(<br>)+$/, '')
}

export const makeText = (html: string, p: Partial<TextEl> = {}): TextEl => ({
  id: uid(), type: 'text', html, x: 147, y: 200, w: 500, h: 30, rot: 0, opacity: 1,
  font: 'Times', size: 18, color: '#000000', bold: false, italic: false, underline: false,
  align: 'center', lineHeight: 1.35, spacing: 0, ...p,
})
export const makeShape = (p: Partial<ShapeEl> = {}): ShapeEl => ({
  id: uid(), type: 'shape', shape: 'rect', x: 247, y: 400, w: 300, h: 160, rot: 0, opacity: 1,
  fill: 'transparent', stroke: '#1b5e20', strokeWidth: 2, radius: 0, dash: 'solid', ...p,
})
export const makeImage = (src: string, p: Partial<ImageEl> = {}): ImageEl => ({
  id: uid(), type: 'image', src, x: 337, y: 60, w: 120, h: 105, rot: 0, opacity: 1, ...p,
})
export const makeTable = (cells: string[][], p: Partial<TableEl> = {}): TableEl => ({
  id: uid(), type: 'table', cells, cols: cells[0].map(() => 1 / cells[0].length),
  x: 147, y: 500, w: 500, h: cells.length * 34, rot: 0, opacity: 1, font: 'Times', size: 15,
  color: '#000000', bold: false, align: 'center', headRow: true, headCol: false,
  headFill: '#e5e7eb', line: '#000000', pad: 6, ...p,
})

export interface KitItem {
  name: string
  make: () => El[]
}

/** Ready-made pieces filled from what the student typed in the editor. */
export function detailBlocks(d: CoverPageData): KitItem[] {
  const e = textToHtml
  const row = (label: string, value: string) => (value.trim() ? [`<b>${e(label)} : </b>${e(value)}`] : [])
  const s = d.submittedBy.single
  const members = d.submittedBy.group
  return [
    { name: 'IUBAT logo', make: () => [makeImage(d.customLogoDataUrl || LOGO)] },
    {
      name: 'University name',
      make: () => [
        makeText('IUBAT-International University of Business Agriculture<br>and Technology', {
          x: 97, y: 175, w: 600, size: 21, bold: true, color: '#2b9926',
        }),
      ],
    },
    { name: 'Heading', make: () => [makeText(e(headingText(d)), { size: 26, bold: true, y: 260 })] },
    { name: 'Topic', make: () => [makeText(e(d.topic), { size: 20, bold: true, y: 310 })] },
    {
      name: 'Course',
      make: () => [
        makeText([...row('Course Code', d.courseCode), ...row('Course Name', d.courseName)].join('<br>'), { size: 16, y: 380, lineHeight: 1.6 }),
      ],
    },
    {
      name: 'Submitted to',
      make: () => [
        makeText(`<b><u>Submitted To</u></b><br>${teacherLines(d).map(e).join('<br>')}`, { size: 16, y: 470, lineHeight: 1.6 }),
      ],
    },
    {
      name: 'Submitted by',
      make: () => [
        makeText(
          [
            '<b><u>Submitted By</u></b>',
            ...row('Name', s.name), ...row('ID', s.id), ...row('Section', d.section), ...row('Program', d.program),
          ].join('<br>'),
          { size: 16, y: 640, lineHeight: 1.6 },
        ),
      ],
    },
    {
      name: 'Member table',
      make: () => [
        makeTable([['Name', 'ID'], ...members.map((m) => [m.name, m.id])], { cols: [0.65, 0.35], y: 660 }),
      ],
    },
    {
      name: 'Dates',
      make: () => {
        const rows = dateRows(d)
        return [
          makeText(
            (rows.length ? rows : [['Date of Submission', formatDisplayDate(d.submissionDate)]])
              .flatMap(([l, v]) => row(l, v)).join('<br>') || '<b>Date : </b>',
            { size: 16, y: 940 },
          ),
        ]
      },
    },
    {
      name: 'Signature line',
      make: () => {
        const group = uid()
        return [
          makeShape({ shape: 'line', x: 500, y: 980, w: 200, h: 1.5, strokeWidth: 1.5, stroke: '#000000', group }),
          makeText('Teacher’s signature', { x: 500, y: 988, w: 200, size: 15, group }),
        ]
      },
    },
  ]
}

const num = (v: unknown, fallback: number, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
const colour = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^(#[0-9a-f]{3,8}|transparent)$/i.test(v) ? v : fallback
const pick = <T extends string>(v: unknown, options: readonly T[], fallback: T) =>
  options.includes(v as T) ? (v as T) : fallback

/** Check a saved or opened project so a broken or hostile file cannot do harm. */
export function readDoc(input: unknown): Doc | null {
  const raw = input as Partial<Doc> | null
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pages) || !raw.pages.length) return null
  const aligns = ['left', 'center', 'right'] as const
  const readEl = (v: unknown): El[] => {
    const e = v as Record<string, unknown>
    if (!e || typeof e !== 'object') return []
    const base = {
      id: uid(),
      x: num(e.x, 100, -2000, 2000), y: num(e.y, 100, -2000, 3000),
      w: num(e.w, 200, 1, 3000), h: num(e.h, 40, 0.5, 3000),
      rot: num(e.rot, 0, -360, 360), opacity: num(e.opacity, 1, 0, 1),
      locked: e.locked === true,
      group: typeof e.group === 'string' ? e.group : undefined,
    }
    if (e.type === 'text')
      return [{
        ...makeText(cleanHtml(String(e.html ?? ''))), ...base,
        font: String(e.font ?? 'Times'), size: num(e.size, 16, 4, 300), color: colour(e.color, '#000000'),
        bold: !!e.bold, italic: !!e.italic, underline: !!e.underline,
        align: pick(e.align, aligns, 'left'), lineHeight: num(e.lineHeight, 1.35, 0.6, 4),
        spacing: num(e.spacing, 0, -10, 60),
      }]
    if (e.type === 'image') {
      const src = String(e.src ?? '')
      if (src !== LOGO && !/^data:image\/(png|jpeg|webp|gif|svg\+xml)[;,]/.test(src)) return []
      return [{ ...base, type: 'image', src }]
    }
    if (e.type === 'shape')
      return [{
        ...base, type: 'shape', shape: pick(e.shape, ['rect', 'ellipse', 'line'] as const, 'rect'),
        fill: colour(e.fill, 'transparent'), stroke: colour(e.stroke, '#000000'),
        strokeWidth: num(e.strokeWidth, 1, 0, 60), radius: num(e.radius, 0, 0, 400),
        dash: pick(e.dash, ['solid', 'dashed', 'dotted', 'double'] as const, 'solid'),
      }]
    if (e.type === 'table' && Array.isArray(e.cells) && e.cells.length && Array.isArray(e.cells[0])) {
      const width = Math.max(1, Math.min(12, e.cells[0].length))
      const cells = (e.cells as unknown[][]).slice(0, 80).map((r) =>
        Array.from({ length: width }, (_, i) => String((Array.isArray(r) ? r[i] : '') ?? '')))
      const cols = Array.isArray(e.cols) && e.cols.length === width
        ? (e.cols as unknown[]).map((c) => num(c, 1 / width, 0.03, 1)) : undefined
      return [{
        ...makeTable(cells, cols ? { cols } : {}), ...base,
        font: String(e.font ?? 'Times'), size: num(e.size, 15, 4, 100), color: colour(e.color, '#000000'),
        bold: !!e.bold, align: pick(e.align, aligns, 'center'), headRow: !!e.headRow, headCol: !!e.headCol,
        headFill: colour(e.headFill, '#e5e7eb'), line: colour(e.line, '#000000'), pad: num(e.pad, 6, 0, 60),
      }]
    }
    return []
  }
  return {
    v: 1,
    name: String(raw.name ?? 'My cover').slice(0, 80),
    pages: raw.pages.slice(0, 30).map((p) => ({
      id: uid(),
      bg: colour(p?.bg, '#ffffff'),
      border: {
        style: pick(p?.border?.style, BORDERS.map((b) => b.id), 'none'),
        color: colour(p?.border?.color, '#1b5e20'),
        width: num(p?.border?.width, 2, 0.5, 20),
        margin: num(p?.border?.margin, 40, 0, 150),
      },
      watermark: num(p?.watermark, 0, 0, 1),
      els: (Array.isArray(p?.els) ? p.els : []).slice(0, 400).flatMap(readEl),
    })),
  }
}

const KEY = 'iubat-cover-studio-v1'
export function loadDoc(): Doc | null {
  try {
    return readDoc(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return null
  }
}
export function storeDoc(doc: Doc): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(doc))
    return true
  } catch {
    return false
  }
}
