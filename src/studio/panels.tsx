import React, { useId, useMemo } from 'react'
import {
  AlignCenter, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignLeft,
  AlignRight, AlignStartHorizontal, AlignStartVertical, ArrowDown, ArrowUp, Bold, Circle, Copy,
  Group as GroupIcon, Image as ImageIcon, Italic, Lock, LockOpen, Minus, Pencil, Plus, Square, Table2, Trash2, Type,
  Underline, Ungroup,
} from 'lucide-react'
import { CoverThumbnail } from '../components/CoverPagePreview'
import { CoverPageData, TEMPLATES } from '../types/coverPage'
import {
  BORDERS, Dash, El, FONTS, PAGE_H, PAGE_W, Page, SWATCHES, ShapeEl, TableEl, TextEl,
  detailBlocks, makeShape, makeTable, makeText,
} from './model'
import { BorderArt } from './PageView'

const smallButton =
  'press inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-800 hover:border-leaf disabled:cursor-not-allowed disabled:opacity-40'
const iconButton = (on = false) =>
  `press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-35 ${
    on ? 'border-leaf bg-leaf text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-leaf'
  }`

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-forest/12 px-4 py-4 last:border-b-0">
      <h2 className="mb-3 font-display text-base font-bold text-forest">{title}</h2>
      {children}
    </section>
  )
}

function Colour({ label, value, onPick, clear }: { label: string; value: string; onPick: (c: string) => void; clear?: boolean }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-2 text-sm font-medium text-slate-800">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {SWATCHES.filter((c) => clear || c !== 'transparent').map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c === 'transparent' ? 'No colour' : c}
            aria-pressed={value === c}
            onClick={() => onPick(c)}
            className={`swatch press h-7 w-7 cursor-pointer rounded-full border border-slate-400/60 ${value === c ? 'outline-2 outline-offset-2 outline-leaf' : ''}`}
            style={{ background: c === 'transparent' ? 'linear-gradient(135deg,#fff 46%,#d3202a 46% 54%,#fff 54%)' : c }}
          />
        ))}
        <label className="swatch press relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border border-slate-400/60 bg-[conic-gradient(#e33,#ee3,#3c3,#3cc,#33e,#e3e,#e33)] focus-within:outline-2 focus-within:outline-leaf">
          <span className="sr-only">{label}: other colour</span>
          <input
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#1b5e20'}
            onChange={(e) => onPick(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  )
}

function Slider({ label, value, min, max, step = 1, unit = '', onValue }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onValue: (n: number) => void
}) {
  return (
    <label className="grid grid-cols-[1fr_auto] items-center gap-x-3 text-sm text-slate-800">
      {label}
      <span className="tabular-nums text-slate-600">{Math.round(value * 100) / 100}{unit}</span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onValue(Number(e.target.value))}
        className="col-span-2 mt-1 h-6 w-full accent-leaf"
      />
    </label>
  )
}

function NumberBox({ label, value, onValue }: { label: string; value: number; onValue: (n: number) => void }) {
  return (
    <label className="text-xs text-slate-600">
      {label}
      <input
        type="number" value={Math.round(value)}
        onChange={(e) => e.target.value !== '' && onValue(Number(e.target.value))}
        className="mt-1 h-9 w-full rounded-md border border-slate-300 px-2 text-sm tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none text-slate-900"
      />
    </label>
  )
}

export function DesignsPanel({ cover, busy, onDesign, onBlank }: {
  cover: CoverPageData
  busy: boolean
  onDesign: (data: CoverPageData) => void
  onBlank: () => void
}) {
  const designs = useMemo(
    () => [
      ...TEMPLATES.map((t) => ({
        id: t.id as string, name: t.name,
        data: { ...cover, template: t.id, docType: cover.docType === 'index' ? ('assignment' as const) : cover.docType },
      })),
      { id: 'index', name: 'Lab Index', data: { ...cover, docType: 'index' as const } },
    ],
    [cover],
  )
  return (
    <Section title="Start this page from a design">
      <p className="-mt-1 mb-4 text-sm leading-snug text-slate-600">
        Filled with the details you typed in the editor. Every part can then be moved and changed.
      </p>
      <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
        <button type="button" onClick={onBlank} className="press cursor-pointer text-left">
          <span className="flex aspect-[794/1123] w-full items-center justify-center border-2 border-dashed border-forest/30 bg-white text-forest hover:border-leaf">
            <Plus className="h-6 w-6" />
          </span>
          <span className="mt-1.5 block text-xs font-medium text-slate-800">Blank page</span>
        </button>
        {designs.map((d) => (
          <button key={d.id} type="button" disabled={busy} onClick={() => onDesign(d.data)} className="press cursor-pointer text-left disabled:opacity-60">
            <span className="block outline-1 outline-forest/20 hover:outline-2 hover:outline-leaf">
              <CoverThumbnail data={d.data} initialScale={0.14} />
            </span>
            <span className="mt-1.5 block text-xs font-medium text-slate-800">{d.name}</span>
          </button>
        ))}
      </div>
    </Section>
  )
}

export function AddPanel({ cover, onAdd, onImage }: {
  cover: CoverPageData
  onAdd: (els: El[]) => void
  onImage: (file: File) => void
}) {
  const details = useMemo(() => detailBlocks(cover), [cover])
  const line = (dash: Dash) => () =>
    onAdd([makeShape({ shape: 'line', x: 197, y: 500, w: 400, h: 2, strokeWidth: 2, dash })])
  const tile =
    'press flex h-16 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:border-leaf hover:text-forest'
  return (
    <>
      <Section title="Text">
        <div className="space-y-2">
          <button type="button" className="press block w-full cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-left font-display text-2xl font-bold hover:border-leaf" onClick={() => onAdd([makeText('Heading', { size: 34, bold: true, y: 300 })])}>
            Heading
          </button>
          <button type="button" className="press block w-full cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-base hover:border-leaf" onClick={() => onAdd([makeText('Type your text here', { size: 18, y: 380 })])}>
            Plain text
          </button>
          <button type="button" lang="bn" className="press block w-full cursor-pointer rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-base hover:border-leaf" style={{ fontFamily: "'Hind Siliguri', sans-serif" }} onClick={() => onAdd([makeText('এখানে লিখুন', { size: 22, y: 380, font: FONTS[6].name })])}>
            বাংলা লেখা
          </button>
        </div>
      </Section>
      <Section title="Your details">
        <div className="flex flex-wrap gap-2">
          {details.map((k) => (
            <button key={k.name} type="button" className={smallButton} onClick={() => onAdd(k.make())}>
              {k.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Shapes, tables and pictures">
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className={tile} onClick={() => onAdd([makeShape()])}><Square className="h-5 w-5" /> Box</button>
          <button type="button" className={tile} onClick={() => onAdd([makeShape({ fill: '#1b5e20', strokeWidth: 0, stroke: 'transparent', h: 60, radius: 30 })])}>
            <span className="h-4 w-8 rounded-full bg-[#1b5e20]" /> Pill
          </button>
          <button type="button" className={tile} onClick={() => onAdd([makeShape({ shape: 'ellipse', w: 180, h: 180, x: 307 })])}><Circle className="h-5 w-5" /> Circle</button>
          <button type="button" className={tile} onClick={line('solid')}><Minus className="h-5 w-5" /> Line</button>
          <button type="button" className={tile} onClick={line('dashed')}><span className="w-8 border-t-2 border-dashed border-current" /> Dashed</button>
          <button type="button" className={tile} onClick={line('double')}><span className="h-1.5 w-8 border-y-2 border-current" /> Double</button>
          <button type="button" className={tile} onClick={() => {
            const group = 'g' + Date.now()
            onAdd([['#0b6b2a', 0, 34], ['#f2d21b', 34, 7], ['#d3202a', 41, 7]].map(([fill, x, w]) =>
              makeShape({ fill: fill as string, x: x as number, y: 0, w: w as number, h: PAGE_H, strokeWidth: 0, stroke: 'transparent', group })))
          }}>
            <span className="flex h-5"><i className="w-3 bg-[#0b6b2a]" /><i className="w-1 bg-[#f2d21b]" /><i className="w-1 bg-[#d3202a]" /></span> Band
          </button>
          <button type="button" className={tile} onClick={() => onAdd([makeTable([['Heading', 'Heading'], ['', ''], ['', '']])])}><Table2 className="h-5 w-5" /> Table</button>
          <label className={`${tile} focus-within:outline-2 focus-within:outline-leaf`}>
            <ImageIcon className="h-5 w-5" /> Picture
            <input
              type="file" accept="image/*" className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onImage(file)
                e.target.value = ''
              }}
            />
          </label>
        </div>
      </Section>
    </>
  )
}

const layerName = (el: El) => {
  if (el.type === 'text') return el.html.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim() || 'Empty text'
  if (el.type === 'image') return 'Picture'
  if (el.type === 'table') return `Table: ${el.cells[0].filter(Boolean).join(', ') || 'empty'}`
  return el.shape === 'line' ? 'Line' : el.shape === 'ellipse' ? 'Circle' : 'Box'
}

export function LayersPanel({ page, selected, onSelect, onPatch, onOrder }: {
  page: Page
  selected: string[]
  onSelect: (ids: string[]) => void
  onPatch: (ids: string[], patch: Partial<El>) => void
  onOrder: (ids: string[], dir: 1 | -1) => void
}) {
  const Icon = { text: Type, image: ImageIcon, table: Table2, shape: Square }
  return (
    <Section title="Layers">
      {!page.els.length && <p className="text-sm text-slate-600">This page is empty. Add text or pick a design to begin.</p>}
      <ul className="space-y-1">
        {[...page.els].reverse().map((el) => {
          const I = Icon[el.type]
          const on = selected.includes(el.id)
          return (
            <li key={el.id} className={`flex items-center rounded-md ${on ? 'bg-leaf/12' : 'hover:bg-mist'}`}>
              <button
                type="button" aria-pressed={on}
                onClick={(e) => onSelect(e.shiftKey ? [...new Set([...selected, el.id])] : [el.id])}
                className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 px-2.5 text-left text-sm text-slate-800"
              >
                <I className="h-4 w-4 shrink-0 text-leaf" />
                <span className="truncate">{layerName(el)}</span>
              </button>
              {on && (
                <>
                  <button type="button" aria-label="Move forward" className="flex h-9 w-7 cursor-pointer items-center justify-center text-slate-600 hover:text-forest" onClick={() => onOrder([el.id], 1)}><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label="Move back" className="flex h-9 w-7 cursor-pointer items-center justify-center text-slate-600 hover:text-forest" onClick={() => onOrder([el.id], -1)}><ArrowDown className="h-4 w-4" /></button>
                </>
              )}
              <button
                type="button" aria-label={el.locked ? 'Unlock' : 'Lock'}
                onClick={() => onPatch([el.id], { locked: !el.locked })}
                className={`flex h-9 w-8 cursor-pointer items-center justify-center hover:text-forest ${el.locked ? 'text-forest' : 'text-slate-400'}`}
              >
                {el.locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}
              </button>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

export function PagePanel({ page, onPage, onFont }: {
  page: Page
  onPage: (patch: Partial<Page>, key?: string) => void
  onFont: (font: string) => void
}) {
  const b = page.border
  const setBorder = (patch: Partial<Page['border']>, key?: string) => onPage({ border: { ...b, ...patch } }, key)
  return (
    <>
      <Section title="Page border">
        <div className="grid grid-cols-4 gap-2 lg:grid-cols-3">
          {BORDERS.map((s) => (
            <button key={s.id} type="button" aria-pressed={b.style === s.id} onClick={() => setBorder({ style: s.id })} className="press cursor-pointer text-center">
              <span className={`relative block aspect-[794/700] overflow-hidden bg-white ${b.style === s.id ? 'outline-3 outline-leaf' : 'outline-1 outline-slate-300 hover:outline-leaf'}`}>
                <span className="absolute left-0 top-0 block origin-top-left" style={{ width: PAGE_W, height: PAGE_H, transform: 'scale(.17)' }}>
                  <BorderArt border={{ style: s.id, color: '#0d3b29', width: 7, margin: 60 }} />
                </span>
              </span>
              <span className="mt-1.5 block text-xs leading-tight text-slate-800">{s.name}</span>
            </button>
          ))}
        </div>
        {b.style !== 'none' && (
          <div className="mt-5 space-y-4">
            {b.style !== 'logo' && <Colour label="Border colour" value={b.color} onPick={(color) => setBorder({ color }, 'border-colour')} />}
            <Slider label="Thickness" value={b.width} min={0.5} max={10} step={0.5} onValue={(width) => setBorder({ width }, 'border-width')} />
            <Slider label="Distance from the edge" value={b.margin} min={10} max={90} onValue={(margin) => setBorder({ margin }, 'border-margin')} />
          </div>
        )}
      </Section>
      <Section title="Page">
        <div className="space-y-4">
          <Slider label="IUBAT watermark" value={Math.round(page.watermark * 100)} min={0} max={40} unit="%" onValue={(n) => onPage({ watermark: n / 100 }, 'watermark')} />
          <Colour label="Paper colour" value={page.bg} onPick={(bg) => onPage({ bg }, 'bg')} />
          <FontSelect label="Change every font on this page" value="" onPick={onFont} />
        </div>
      </Section>
    </>
  )
}

function FontSelect({ label, value, onPick }: { label: string; value: string; onPick: (f: string) => void }) {
  return (
    <label className="block text-sm font-medium text-slate-800">
      {label}
      <select
        value={value}
        onChange={(e) => e.target.value && onPick(e.target.value)}
        className="mt-1.5 h-10 w-full cursor-pointer rounded-md border border-slate-300 bg-white px-2 text-sm font-normal text-slate-900"
      >
        {!value && <option value="">Choose a font</option>}
        {FONTS.map((f) => <option key={f.name} value={f.name} style={{ fontFamily: f.css }}>{f.name}</option>)}
      </select>
    </label>
  )
}

export interface ElementActions {
  patch: (ids: string[], patch: Partial<El>, key?: string) => void
  align: (where: 'left' | 'cx' | 'right' | 'top' | 'cy' | 'bottom') => void
  duplicate: () => void
  remove: () => void
  order: (ids: string[], dir: 1 | -1) => void
  group: () => void
  edit: (id: string) => void
}

export function ElementPanel({ els, editing, actions }: { els: El[]; editing: boolean; actions: ElementActions }) {
  const ids = els.map((e) => e.id)
  const one = els.length === 1 ? els[0] : null
  const set = (patch: Partial<Omit<TextEl, 'type'> & Omit<ShapeEl, 'type'> & Omit<TableEl, 'type'>>, key?: string) => actions.patch(ids, patch as Partial<El>, key)
  const written = els.filter((e): e is TextEl | TableEl => e.type === 'text' || e.type === 'table')
  const text = written.length === els.length ? written[0] : null
  const allText = els.every((e) => e.type === 'text')
  const shape = one?.type === 'shape' ? one : null
  const table = one?.type === 'table' ? one : null
  const grouped = els.length > 1 && els.every((e) => e.group && e.group === els[0].group)
  const aligns = [
    ['left', 'Left', AlignStartVertical], ['cx', 'Centre across', AlignCenterVertical], ['right', 'Right', AlignEndVertical],
    ['top', 'Top', AlignStartHorizontal], ['cy', 'Centre down', AlignCenterHorizontal], ['bottom', 'Bottom', AlignEndHorizontal],
  ] as const

  /** While typing, formatting applies to the highlighted words only. */
  const format = (command: 'bold' | 'italic' | 'underline', value: boolean) => {
    if (editing) document.execCommand(command)
    else set({ [command]: !value })
  }
  const keepFocus = (e: React.PointerEvent | React.MouseEvent) => editing && e.preventDefault()

  return (
    <>
      <Section title={els.length > 1 ? `${els.length} things selected` : { text: 'Text', image: 'Picture', shape: 'Shape', table: 'Table' }[els[0].type]}>
        <div className="flex flex-wrap gap-1.5">
          {one && (one.type === 'text' || one.type === 'table') && (
            <button type="button" className={smallButton} disabled={one.locked} onClick={() => actions.edit(one.id)}><Pencil className="h-4 w-4" /> Edit</button>
          )}
          <button type="button" className={smallButton} onClick={actions.duplicate}><Copy className="h-4 w-4" /> Copy</button>
          <button type="button" aria-label="Delete" title="Delete" className={`${iconButton()} hover:!border-red-600 hover:text-red-700`} onClick={actions.remove}><Trash2 className="h-4 w-4" /></button>
          <button type="button" aria-label={els[0].locked ? 'Unlock' : 'Lock'} title={els[0].locked ? 'Unlock' : 'Lock'} className={iconButton(!!els[0].locked)} onClick={() => actions.patch(ids, { locked: !els[0].locked })}>
            {els[0].locked ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}
          </button>
          <button type="button" aria-label="Bring forward" title="Bring forward" className={iconButton()} onClick={() => actions.order(ids, 1)}><ArrowUp className="h-4 w-4" /></button>
          <button type="button" aria-label="Send back" title="Send back" className={iconButton()} onClick={() => actions.order(ids, -1)}><ArrowDown className="h-4 w-4" /></button>
          {els.length > 1 && (
            <button type="button" className={smallButton} onClick={actions.group}>
              {grouped ? <Ungroup className="h-4 w-4" /> : <GroupIcon className="h-4 w-4" />} {grouped ? 'Ungroup' : 'Group'}
            </button>
          )}
        </div>
      </Section>

      {text && (
        <Section title="Lettering">
          <div className="space-y-4" onMouseDown={(e) => (e.target as HTMLElement).closest('button') && keepFocus(e)}>
            <FontSelect label="Font" value={text.font} onPick={(font) => set({ font })} />
            <Slider label="Size" value={text.size} min={8} max={90} step={0.5} onValue={(size) => set({ size }, 'size')} />
            <div className="flex flex-wrap gap-1.5">
              <button type="button" aria-label="Bold" aria-pressed={text.bold} className={iconButton(text.bold)} onClick={() => format('bold', text.bold)}><Bold className="h-4 w-4" /></button>
              {allText && text.type === 'text' && (
                <>
                  <button type="button" aria-label="Italic" aria-pressed={text.italic} className={iconButton(text.italic)} onClick={() => format('italic', text.italic)}><Italic className="h-4 w-4" /></button>
                  <button type="button" aria-label="Underline" aria-pressed={text.underline} className={iconButton(text.underline)} onClick={() => format('underline', text.underline)}><Underline className="h-4 w-4" /></button>
                </>
              )}
              {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, I]) => (
                <button key={a} type="button" aria-label={`Text ${a}`} aria-pressed={text.align === a} className={iconButton(text.align === a)} onClick={() => set({ align: a })}><I className="h-4 w-4" /></button>
              ))}
            </div>
            {editing && allText && <p className="text-sm leading-snug text-slate-600">Highlight some words, then press bold, italic or underline to change only those.</p>}
            <Colour label="Text colour" value={text.color} onPick={(color) => set({ color }, 'color')} />
            {allText && text.type === 'text' && (
              <>
                <Slider label="Line spacing" value={text.lineHeight} min={0.9} max={3} step={0.05} onValue={(lineHeight) => set({ lineHeight }, 'lh')} />
                <Slider label="Letter spacing" value={text.spacing} min={-2} max={16} step={0.25} onValue={(spacing) => set({ spacing }, 'ls')} />
              </>
            )}
          </div>
        </Section>
      )}

      {table && (
        <Section title="Rows and columns">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={smallButton} onClick={() => set({ cells: [...table.cells, table.cells[0].map(() => '')], h: table.h * (1 + 1 / table.cells.length) })}><Plus className="h-4 w-4" /> Row</button>
              <button type="button" className={smallButton} disabled={table.cells.length < 2} onClick={() => set({ cells: table.cells.slice(0, -1), h: table.h * (1 - 1 / table.cells.length) })}><Minus className="h-4 w-4" /> Row</button>
              <button
                type="button" className={smallButton} disabled={table.cols.length >= 10}
                onClick={() => {
                  const n = table.cols.length
                  set({ cells: table.cells.map((r) => [...r, '']), cols: [...table.cols.map((c) => (c * n) / (n + 1)), 1 / (n + 1)] })
                }}
              ><Plus className="h-4 w-4" /> Column</button>
              <button
                type="button" className={smallButton} disabled={table.cols.length < 2}
                onClick={() => {
                  const cols = table.cols.slice(0, -1)
                  const total = cols.reduce((a, c) => a + c, 0)
                  set({ cells: table.cells.map((r) => r.slice(0, -1)), cols: cols.map((c) => c / total) })
                }}
              ><Minus className="h-4 w-4" /> Column</button>
            </div>
            {table.cols.length > 1 && table.cols.map((c, i) => (
              <Slider
                key={i} label={`Column ${i + 1} width`} value={Math.round(c * 100)} min={6} max={88} unit="%"
                onValue={(n) => {
                  const rest = 1 - c
                  const v = n / 100
                  const cols = table.cols.map((x, j) => (j === i ? v : (x / rest) * (1 - v)))
                  if (cols.every((x) => x > 0.03)) set({ cols }, `col${i}`)
                }}
              />
            ))}
            <Slider label="Cell padding" value={table.pad} min={0} max={24} onValue={(pad) => set({ pad, h: 20 }, 'pad')} />
            <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-[18px] w-[18px] accent-leaf" checked={table.headRow} onChange={(e) => set({ headRow: e.target.checked })} /> Heading row</label>
            <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-[18px] w-[18px] accent-leaf" checked={table.headCol} onChange={(e) => set({ headCol: e.target.checked })} /> Heading column</label>
            {table.headRow && <Colour label="Heading row fill" value={table.headFill} clear onPick={(headFill) => set({ headFill }, 'hf')} />}
            <Colour label="Line colour" value={table.line} clear onPick={(line) => set({ line }, 'line')} />
          </div>
        </Section>
      )}

      {shape && (
        <Section title="Look">
          <div className="space-y-4">
            {shape.shape !== 'line' && <Colour label="Fill" value={shape.fill} clear onPick={(fill) => set({ fill }, 'fill')} />}
            <Colour
              label={shape.shape === 'line' ? 'Line colour' : 'Outline'} value={shape.stroke} clear={shape.shape !== 'line'}
              onPick={(stroke) => set({ stroke, strokeWidth: shape.strokeWidth || 2 }, 'stroke')}
            />
            <Slider label="Line thickness" value={shape.strokeWidth} min={0} max={24} step={0.5} onValue={(strokeWidth) => set(shape.shape === 'line' ? { strokeWidth, h: Math.max(1, strokeWidth) } : { strokeWidth }, 'sw')} />
            <div role="group" aria-label="Line style" className="flex gap-1.5">
              {(['solid', 'dashed', 'dotted', 'double'] as const).map((d) => (
                <button key={d} type="button" aria-label={d} aria-pressed={shape.dash === d} onClick={() => set({ dash: d })} className={`${iconButton(shape.dash === d)} !w-auto flex-1`}>
                  <span className="w-7" style={{ borderTop: `${d === 'double' ? 4 : 2}px ${d} currentColor` }} />
                </button>
              ))}
            </div>
            {shape.shape === 'rect' && <Slider label="Rounded corners" value={shape.radius} min={0} max={120} onValue={(radius) => set({ radius }, 'radius')} />}
          </div>
        </Section>
      )}

      <Section title={els.length > 1 ? 'Line up with each other' : 'Place on the page'}>
        <div className="flex flex-wrap gap-1.5">
          {aligns.map(([where, label, I]) => (
            <button key={where} type="button" aria-label={label} title={label} className={iconButton()} onClick={() => actions.align(where)}><I className="h-4 w-4" /></button>
          ))}
        </div>
        {one && (
          <div className="mt-4 grid grid-cols-4 gap-2">
            <NumberBox label="Across" value={one.x} onValue={(x) => actions.patch(ids, { x }, 'x')} />
            <NumberBox label="Down" value={one.y} onValue={(y) => actions.patch(ids, { y }, 'y')} />
            <NumberBox label="Width" value={one.w} onValue={(w) => actions.patch(ids, { w: Math.max(2, w) }, 'w')} />
            <NumberBox label="Turn" value={one.rot} onValue={(rot) => actions.patch(ids, { rot }, 'rot')} />
          </div>
        )}
        <div className="mt-4">
          <Slider label="See-through" value={Math.round((1 - els[0].opacity) * 100)} min={0} max={95} unit="%" onValue={(n) => actions.patch(ids, { opacity: 1 - n / 100 }, 'opacity')} />
        </div>
      </Section>
    </>
  )
}
