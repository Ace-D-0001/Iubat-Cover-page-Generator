import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ChevronDown, Copy, Download, FileDown, FolderOpen, Image as ImageIcon, Keyboard, Layers, LayoutTemplate,
  Maximize, Minus, Plus, Printer, Redo2, SlidersHorizontal, Trash2, Undo2, X,
} from 'lucide-react'
import '@fontsource/tinos/latin-700-italic.css'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-700.css'
import '@fontsource/courier-prime/latin-400.css'
import '@fontsource/courier-prime/latin-700.css'
import '@fontsource/hind-siliguri/bengali-400.css'
import '@fontsource/hind-siliguri/bengali-700.css'
import '@fontsource/hind-siliguri/latin-400.css'
import '@fontsource/hind-siliguri/latin-700.css'
import '@fontsource-variable/eb-garamond/index.css'
import '@fontsource-variable/inter/wght-italic.css'
import { Navigate, RouteLink } from '../components/RouteLink'
import { saveFile, sheetToPng, sheetsToPdf } from '../exporter'
import { CoverPageData } from '../types/coverPage'
import { Canvas, unionOf } from './Canvas'
import { coverToPage } from './convert'
import { Doc, El, PAGE_H, PAGE_W, Page, emptyPage, loadDoc, makeImage, readDoc, uid } from './model'
import { PageView } from './PageView'
import { AddPanel, DesignsPanel, ElementActions, ElementPanel, LayersPanel, PagePanel } from './panels'
import { useDoc } from './useDoc'

type Panel = 'designs' | 'add' | 'style' | 'layers'
interface Toast { text: string; undo?: boolean; bad?: boolean }

interface StudioProps {
  cover: CoverPageData
  /** Open this cover instead of the saved studio design. */
  openCover: boolean
  onOpened: () => void
  onNavigate: Navigate
}

const SHORTCUTS: Array<[string, string]> = [
  ['Double-click', 'Edit text or a table'],
  ['Arrow keys', 'Nudge (hold Shift for 10×)'],
  ['Shift + click', 'Select more than one'],
  ['Ctrl + D', 'Duplicate'],
  ['Ctrl + C, Ctrl + V', 'Copy and paste'],
  ['Ctrl + Z, Ctrl + Y', 'Undo and redo'],
  ['Ctrl + G', 'Group or ungroup'],
  ['Ctrl + A', 'Select everything'],
  ['Delete', 'Remove'],
  ['Hold Ctrl while dragging', 'Turn off snapping'],
  ['Ctrl + scroll', 'Zoom'],
]

function shrinkImage(file: File): Promise<{ src: string; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round((img.naturalWidth || 600) * k))
      canvas.height = Math.max(1, Math.round((img.naturalHeight || 600) * k))
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const photo = file.type === 'image/jpeg'
      resolve({ src: canvas.toDataURL(photo ? 'image/jpeg' : 'image/png', 0.88), w: canvas.width, h: canvas.height })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Unreadable image'))
    }
    img.src = url
  })
}

export default function Studio({ cover, openCover, onOpened, onNavigate }: StudioProps) {
  const [stored] = useState(loadDoc)
  const store = useDoc(stored ?? { v: 1, name: 'My cover', pages: [emptyPage()] })
  const { doc, now, change, quiet, hold, release, undo, redo } = store
  const [pageIndex, setPageIndex] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<string | null>(null)
  const [fresh, setFresh] = useState<string[]>([])
  const [panel, setPanel] = useState<Panel>('designs')
  const [sheet, setSheet] = useState(false) // phones: is the panel sheet open
  const [zoomSet, setZoom] = useState<number | null>(null)
  const [fit, setFit] = useState(0.6)
  const [toast, setToast] = useState<Toast | null>(null)
  const [busy, setBusy] = useState('')
  const [menu, setMenu] = useState(false)
  const [help, setHelp] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const exportRef = useRef<HTMLDivElement | null>(null)
  const openRef = useRef<HTMLInputElement | null>(null)
  const clipboard = useRef<El[]>([])
  const zoom = zoomSet ?? fit
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom

  const index = Math.min(pageIndex, doc.pages.length - 1)
  const page = doc.pages[index]
  const chosen = page.els.filter((e) => selected.includes(e.id))

  const mapPage = useCallback(
    (fn: (p: Page) => Page) => (d: Doc): Doc => ({
      ...d, pages: d.pages.map((p, i) => (i === index ? fn(p) : p)),
    }),
    [index],
  )
  const mapEls = useCallback(
    (fn: (els: El[]) => El[]) => mapPage((p) => ({ ...p, els: fn(p.els) })),
    [mapPage],
  )

  const say = useCallback((t: Toast) => setToast(t), [])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.undo ? 6000 : 3500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (!store.saved) say({ text: 'Your browser storage is full, so this is not being saved. Use Save project file.', bad: true })
  }, [store.saved, say])

  // Fit the page to the space, and refit when the space changes.
  const typing = useRef(false)
  typing.current = !!editing
  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => {
      if (typing.current) return // the phone keyboard opening must not shrink the page
      const pad = el.clientWidth < 640 ? 40 : 64
      const across = (el.clientWidth - pad) / PAGE_W
      const down = (el.clientHeight - pad) / PAGE_H
      // In a short space (panel open, phone on its side) fit the width and scroll.
      const short = el.clientHeight < 340
      setFit(Math.max(0.2, short ? Math.min(0.75, across) : Math.min(1.4, across, down)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      setZoom((z) => Math.min(3, Math.max(0.2, (z ?? fit) * Math.exp(-e.deltaY / 400))))
    }
    // Pinch to zoom, keeping the point between the fingers in place
    let pinch: { gap: number; zoom: number; x: number; y: number } | null = null
    const gapOf = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return
      const box = el.getBoundingClientRect()
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - box.left
      const my = (e.touches[0].clientY + e.touches[1].clientY) / 2 - box.top
      const z = zoomRef.current
      pinch = { gap: gapOf(e.touches), zoom: z, x: (el.scrollLeft + mx) / z, y: (el.scrollTop + my) / z }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch || e.touches.length !== 2) return
      e.preventDefault()
      const box = el.getBoundingClientRect()
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - box.left
      const my = (e.touches[0].clientY + e.touches[1].clientY) / 2 - box.top
      const z = Math.min(3, Math.max(0.2, (pinch.zoom * gapOf(e.touches)) / pinch.gap))
      const { x, y } = pinch
      setZoom(z)
      requestAnimationFrame(() => el.scrollTo(x * z - mx, y * z - my))
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [fit])

  // With the panel open on a phone, keep the selected piece in view.
  const firstChosen = selected[0]
  useEffect(() => {
    if (!sheet || !firstChosen) return
    const timer = setTimeout(
      () => stageRef.current?.querySelector(`[data-el="${firstChosen}"]`)?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }),
      300,
    )
    return () => clearTimeout(timer)
  }, [sheet, firstChosen])

  const placeDesign = useCallback(
    async (data: CoverPageData, message?: string) => {
      setBusy('design')
      try {
        const next = await coverToPage(data)
        change((d) => ({ ...d, pages: d.pages.map((p, i) => (i === index ? next : p)) }))
        setSelected([])
        setEditing(null)
        if (message) say({ text: message, undo: true })
      } catch (err) {
        console.error(err)
        say({ text: 'That design could not be opened. Try again.', bad: true })
      } finally {
        setBusy('')
      }
    },
    [change, index, say],
  )

  // First visit, or arriving from the editor: begin with the student's own cover.
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (openCover) {
      void placeDesign(cover, stored ? 'Opened your cover in place of page 1.' : undefined)
      onOpened()
    } else if (!stored) void placeDesign(cover)
  }, [cover, onOpened, openCover, placeDesign, stored])

  const add = useCallback(
    (els: El[]) => {
      // Put new text, tables and pictures in clear space instead of on top of other text.
      const here = now.current.pages[index]
      const solid = here.els.filter((e) => e.type !== 'shape')
      const box = unionOf(els)
      const height = box.y1 - box.y0
      const clear = (y: number) =>
        solid.every((e) => {
          const b = unionOf([e])
          return b.x1 <= box.x0 || b.x0 >= box.x1 || b.y1 <= y || b.y0 >= y + height
        })
      let shift = 0
      if (els.some((e) => e.type !== 'shape') && !clear(box.y0)) {
        const end = PAGE_H - here.border.margin - 12 - height
        const spots = solid.map((e) => unionOf([e]).y1 + 18).filter((y) => y <= end && clear(y))
        spots.sort((a, b) => Math.abs(a - box.y0) - Math.abs(b - box.y0))
        if (spots.length) shift = spots[0] - box.y0
      }
      const placed = els.map((e) => ({ ...e, y: e.y + shift }))
      change(mapEls((all) => [...all, ...placed]))
      const ids = placed.map((e) => e.id)
      setSelected(ids)
      setFresh(ids)
      setSheet(false)
      setTimeout(() => setFresh([]), 400)
    },
    [change, index, mapEls, now],
  )

  const addImage = async (file: File) => {
    try {
      const { src, w, h } = await shrinkImage(file)
      const k = Math.min(1, 320 / Math.max(w, h))
      add([makeImage(src, { w: w * k, h: h * k, x: (PAGE_W - w * k) / 2, y: 380 })])
    } catch {
      say({ text: 'That picture could not be read. Use a PNG or JPG file.', bad: true })
    }
  }

  const copies = (els: El[], offset = 16) => {
    const groups = new Map<string, string>()
    return els.map((e) => {
      if (e.group && !groups.has(e.group)) groups.set(e.group, uid())
      return { ...e, id: uid(), x: e.x + offset, y: e.y + offset, locked: false, group: e.group && groups.get(e.group) }
    })
  }
  const insertCopies = (els: El[]) => {
    if (!els.length) return
    const next = copies(els)
    change(mapEls((all) => [...all, ...next]))
    setSelected(next.map((e) => e.id))
  }

  const actions: ElementActions = {
    patch: (ids, patch, key) =>
      change(mapEls((els) => els.map((e) => (ids.includes(e.id) ? ({ ...e, ...patch } as El) : e))), key && `${key}:${ids.join()}`),
    duplicate: () => insertCopies(chosen),
    remove: () => {
      const gone = chosen.filter((e) => !e.locked).map((e) => e.id)
      if (!gone.length) return say({ text: 'This is locked. Unlock it first.' })
      change(mapEls((els) => els.filter((e) => !gone.includes(e.id))))
      setSelected([])
    },
    order: (ids, dir) =>
      change(
        mapEls((els) => {
          const list = [...els]
          const order = list.map((_, i) => i)
          if (dir > 0) order.reverse()
          for (const i of order) {
            const j = i + dir
            if (ids.includes(list[i].id) && list[j] && !ids.includes(list[j].id)) [list[i], list[j]] = [list[j], list[i]]
          }
          return list
        }),
      ),
    group: () => {
      if (chosen.length < 2) return
      const same = chosen.every((e) => e.group && e.group === chosen[0].group)
      actions.patch(selected, { group: same ? undefined : uid() })
    },
    edit: (id) => {
      setSelected([id])
      setEditing(id)
      setSheet(false)
    },
    align: (where) => {
      const free = chosen.filter((e) => !e.locked)
      if (!free.length) return
      const all = unionOf(free)
      const target = free.length > 1 ? all : { x0: 0, y0: 0, x1: PAGE_W, y1: PAGE_H }
      const margin = free.length > 1 ? 0 : page.border.margin
      change(
        mapEls((els) =>
          els.map((e) => {
            if (!free.some((f) => f.id === e.id)) return e
            const b = unionOf([e])
            const shift = {
              left: [target.x0 + margin - b.x0, 0], right: [target.x1 - margin - b.x1, 0],
              cx: [(target.x0 + target.x1 - b.x0 - b.x1) / 2, 0],
              top: [0, target.y0 + margin - b.y0], bottom: [0, target.y1 - margin - b.y1],
              cy: [0, (target.y0 + target.y1 - b.y0 - b.y1) / 2],
            }[where]
            return { ...e, x: e.x + shift[0], y: e.y + shift[1] }
          }),
        ),
      )
    },
  }

  // Keyboard. The latest handler is kept in a ref so the listener is added once.
  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (t.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return
    const mod = e.ctrlKey || e.metaKey
    const k = e.key.toLowerCase()
    const act = (fn: () => void) => {
      e.preventDefault()
      fn()
    }
    if (mod && k === 'z') return act(e.shiftKey ? redo : undo)
    if (mod && k === 'y') return act(redo)
    if (mod && k === 'a') return act(() => setSelected(page.els.filter((x) => !x.locked).map((x) => x.id)))
    if (mod && k === 'v') return act(() => insertCopies(clipboard.current))
    if (e.key === 'Escape') {
      setSelected([])
      setMenu(false)
      setHelp(false)
      return
    }
    if (!chosen.length) return
    if (mod && k === 'c') return act(() => { clipboard.current = chosen })
    if (mod && k === 'x') return act(() => { clipboard.current = chosen; actions.remove() })
    if (mod && k === 'd') return act(actions.duplicate)
    if (mod && k === 'g') return act(actions.group)
    if (e.key === 'Delete' || e.key === 'Backspace') return act(actions.remove)
    if (e.key === 'Enter' && chosen.length === 1 && (chosen[0].type === 'text' || chosen[0].type === 'table') && !chosen[0].locked && t === document.body)
      return act(() => setEditing(chosen[0].id))
    const step = e.shiftKey ? 10 : 1
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (move && !mod)
      act(() =>
        change(
          mapEls((els) => els.map((x) => (selected.includes(x.id) && !x.locked ? { ...x, x: x.x + move[0], y: x.y + move[1] } : x))),
          `nudge:${selected.join()}`,
        ),
      )
  }
  const keyRef = useRef(onKey)
  keyRef.current = onKey
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keyRef.current(e)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])

  const goTo = (i: number) => {
    setPageIndex(i)
    setSelected([])
    setEditing(null)
  }
  const addPage = (copy: boolean) => {
    const next: Page = copy ? { ...page, id: uid(), els: copies(page.els, 0) } : { ...emptyPage(), border: page.border }
    change((d) => ({ ...d, pages: [...d.pages.slice(0, index + 1), next, ...d.pages.slice(index + 1)] }))
    goTo(index + 1)
  }
  const removePage = () => {
    change((d) => ({ ...d, pages: d.pages.filter((_, i) => i !== index) }))
    goTo(Math.max(0, index - 1))
    say({ text: `Page ${index + 1} removed.`, undo: true })
  }

  const fileName = (doc.name.trim() || 'My cover').replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '').trim().replace(/\s+/g, '_') || 'My_cover'
  const sheets = () => [...exportRef.current!.querySelectorAll<HTMLElement>('.studio-page')]
  const run = async (label: string, done: string, work: () => Promise<void>) => {
    if (busy) return
    setMenu(false)
    ;(document.activeElement as HTMLElement | null)?.blur()
    setBusy(label)
    await new Promise((r) => setTimeout(r, 30)) // let an open text box save first
    try {
      await work()
      say({ text: done })
    } catch (err) {
      console.error(err)
      say({ text: 'The file could not be made. Try Print, then choose Save as PDF.', bad: true })
    } finally {
      setBusy('')
    }
  }
  const savePdf = () =>
    run('pdf', 'PDF downloaded', async () => {
      const pdf = await sheetsToPdf(sheets(), doc.name)
      await pdf.save(`${fileName}.pdf`, { returnPromise: true })
    })
  const savePng = () =>
    run('png', 'PNG downloaded', async () => saveFile(await sheetToPng(sheets()[index]), `${fileName}${doc.pages.length > 1 ? `_${index + 1}` : ''}.png`))
  const saveProject = () => {
    setMenu(false)
    const url = URL.createObjectURL(new Blob([JSON.stringify(now.current)], { type: 'application/json' }))
    saveFile(url, `${fileName}.cover.json`)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    say({ text: 'Project file saved. Open it here on any device to keep editing.' })
  }
  const openProject = async (file: File) => {
    try {
      const next = readDoc(JSON.parse(await file.text()))
      if (!next) throw new Error('Not a cover project')
      change(() => next)
      goTo(0)
      say({ text: `Opened ${next.name}.`, undo: true })
    } catch {
      say({ text: 'That is not a Cover Studio project file.', bad: true })
    }
  }

  const styleContent = chosen.length ? (
    <ElementPanel els={chosen} editing={!!editing} actions={actions} />
  ) : (
    <PagePanel
      page={page}
      onPage={(patch, key) => change(mapPage((p) => ({ ...p, ...patch })), key)}
      onFont={(font) => change(mapEls((els) => els.map((e) => (e.type === 'text' || e.type === 'table' ? { ...e, font } : e))))}
    />
  )
  const left = panel === 'style' ? 'designs' : panel
  const content = (which: Panel) =>
    which === 'designs' ? (
      <DesignsPanel
        cover={cover}
        busy={busy === 'design'}
        onBlank={() => {
          change(mapPage((p) => ({ ...emptyPage(), id: p.id })))
          setSelected([])
          setSheet(false)
          say({ text: 'Page cleared.', undo: true })
        }}
        onDesign={(d) => {
          setSheet(false)
          void placeDesign(d, 'Design changed.')
        }}
      />
    ) : which === 'add' ? (
      <AddPanel cover={cover} onAdd={add} onImage={addImage} />
    ) : which === 'layers' ? (
      <LayersPanel page={page} selected={selected} onSelect={setSelected} onPatch={actions.patch} onOrder={actions.order} />
    ) : (
      styleContent
    )

  const tabs: Array<[Panel, string, typeof Plus]> = [
    ['designs', 'Designs', LayoutTemplate], ['add', 'Add', Plus], ['layers', 'Layers', Layers],
  ]
  const bar = 'press inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 text-sm font-semibold text-slate-800 hover:bg-mist disabled:cursor-default disabled:opacity-30'
  const menuItem = 'flex h-11 w-full cursor-pointer items-center gap-3 px-4 text-left text-sm font-medium text-slate-800 hover:bg-mist'

  const canvas = useMemo(
    () => ({
      onLive: (patches: Map<string, Partial<El>>) =>
        quiet(mapEls((els) => els.map((e) => (patches.has(e.id) ? ({ ...e, ...patches.get(e.id) } as El) : e)))),
    }),
    [mapEls, quiet],
  )

  return (
    <>
      <div className="no-print flex h-dvh flex-col overflow-hidden bg-mist">
        <header className="relative z-40 flex h-14 shrink-0 items-center gap-1 border-b border-forest/15 bg-white px-2 sm:px-3">
          <RouteLink to="home" onNavigate={onNavigate} aria-label="Back to the home page" className={bar}>
            <ArrowLeft className="h-5 w-5" />
            <img src="/site-logo-96.png" alt="" width={28} height={28} className="hidden h-7 w-7 rounded-md sm:block" />
          </RouteLink>
          <h1 className="hidden whitespace-nowrap font-display text-lg font-bold tracking-tight text-forest md:block">
            IUBAT Cover Studio
          </h1>
          <input
            aria-label="Design name"
            value={doc.name}
            onChange={(e) => change((d) => ({ ...d, name: e.target.value }), 'name')}
            className="ml-1 h-9 w-0 min-w-0 flex-1 rounded-md border border-transparent px-2 text-sm text-slate-700 hover:border-slate-300 focus:border-leaf focus:outline-none md:ml-3 md:max-w-56"
          />
          <button type="button" aria-label="Undo" title="Undo" disabled={!store.canUndo} onClick={undo} className={`${bar} md:ml-auto`}><Undo2 className="h-5 w-5" /></button>
          <button type="button" aria-label="Redo" title="Redo" disabled={!store.canRedo} onClick={redo} className={bar}><Redo2 className="h-5 w-5" /></button>
          <button type="button" aria-label="Keyboard shortcuts" title="Keyboard shortcuts" onClick={() => setHelp(true)} className={`${bar} max-lg:hidden`}><Keyboard className="h-5 w-5" /></button>
          <div className="relative ml-1 flex">
            <button type="button" onClick={savePdf} disabled={!!busy} className="press inline-flex h-10 cursor-pointer items-center gap-2 rounded-l-md bg-leaf px-3 text-sm font-bold text-white hover:bg-forest disabled:opacity-70 sm:px-4">
              <Download className="h-4 w-4" />
              <span className="max-sm:hidden">{busy === 'pdf' ? 'Making PDF…' : 'Download PDF'}</span>
              <span className="sm:hidden">{busy === 'pdf' ? '…' : 'PDF'}</span>
            </button>
            <button type="button" aria-label="More ways to save" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="press inline-flex h-10 w-9 cursor-pointer items-center justify-center rounded-r-md border-l border-white/30 bg-leaf text-white hover:bg-forest">
              <ChevronDown className={`h-4 w-4 transition-transform ${menu ? 'rotate-180' : ''}`} />
            </button>
            {menu && (
              <>
                <div className="fixed inset-0" onClick={() => setMenu(false)} />
                <div className="menu-in absolute right-0 top-12 w-60 overflow-hidden rounded-lg border border-forest/15 bg-white py-1.5 shadow-[0_16px_40px_rgba(13,59,41,.22)]">
                  <button type="button" className={menuItem} onClick={savePng}><ImageIcon className="h-4 w-4 text-leaf" /> PNG of this page</button>
                  <button type="button" className={menuItem} onClick={() => { setMenu(false); setTimeout(() => window.print(), 50) }}><Printer className="h-4 w-4 text-leaf" /> Print</button>
                  <hr className="my-1.5 border-forest/12" />
                  <button type="button" className={menuItem} onClick={saveProject}><FileDown className="h-4 w-4 text-leaf" /> Save project file</button>
                  <button type="button" className={menuItem} onClick={() => { setMenu(false); openRef.current?.click() }}><FolderOpen className="h-4 w-4 text-leaf" /> Open project file</button>
                </div>
              </>
            )}
            <input ref={openRef} type="file" accept=".json,application/json" className="hidden" aria-label="Open project file" onChange={(e) => { const f = e.target.files?.[0]; if (f) void openProject(f); e.target.value = '' }} />
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-72 shrink-0 flex-col border-r border-forest/15 bg-white lg:flex" aria-label="Designs, pieces and layers">
            <div role="tablist" className="grid shrink-0 grid-cols-3 border-b border-forest/12">
              {tabs.map(([id, label, I]) => (
                <button key={id} type="button" role="tab" aria-selected={left === id} onClick={() => setPanel(id)} className={`flex h-12 cursor-pointer items-center justify-center gap-1.5 border-b-[3px] pt-[3px] text-sm font-semibold ${left === id ? 'border-leaf text-forest' : 'border-transparent text-slate-600 hover:text-forest'}`}>
                  <I className="h-4 w-4" /> {label}
                </button>
              ))}
            </div>
            <div key={left} className="panel-in min-h-0 flex-1 overflow-y-auto">{content(left)}</div>
          </aside>

          <main className="relative flex min-w-0 flex-1 flex-col">
            <div ref={stageRef} className="min-h-0 flex-1 overflow-auto overscroll-contain [touch-action:pan-x_pan-y]">
              <Canvas
                key={page.id}
                page={page}
                zoom={zoom}
                selected={selected}
                editing={editing}
                fresh={fresh}
                onSelect={setSelected}
                onEdit={(id) => {
                  if (id) setSelected([id])
                  setEditing(id)
                }}
                onLive={canvas.onLive}
                onHold={hold}
                onRelease={release}
                onCommit={(id, patch) => {
                  const before = now.current.pages[index].els.find((e) => e.id === id) as Record<string, unknown> | undefined
                  if (before && Object.entries(patch).some(([k, v]) => JSON.stringify(before[k]) !== JSON.stringify(v))) actions.patch([id], patch)
                }}
              />
            </div>

            <div className="flex h-[76px] shrink-0 items-center gap-2 border-t [@media(max-height:480px)]:hidden border-forest/15 bg-white px-3">
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 pl-1">
                {doc.pages.map((p, i) => (
                  <button key={p.id} type="button" title={`Page ${i + 1}`} aria-label={`Page ${i + 1}`} aria-current={i === index ? 'page' : undefined} onClick={() => goTo(i)} className={`press relative h-14 w-10 shrink-0 cursor-pointer overflow-hidden bg-white ${i === index ? 'outline-3 outline-leaf' : 'outline-1 outline-slate-300 hover:outline-leaf'}`}>
                    <span className="pointer-events-none absolute left-0 top-0 block origin-top-left" style={{ transform: `scale(${40 / PAGE_W})` }}><PageView page={p} /></span>
                  </button>
                ))}
                <button type="button" aria-label="Add a page" title="Add a page" onClick={() => addPage(false)} className="press flex h-14 w-10 shrink-0 cursor-pointer items-center justify-center border-2 border-dashed border-forest/30 text-forest hover:border-leaf"><Plus className="h-4 w-4" /></button>
              </div>
              <button type="button" aria-label="Copy this page" title="Copy this page" onClick={() => addPage(true)} className={bar}><Copy className="h-4 w-4" /></button>
              <button type="button" aria-label="Remove this page" title="Remove this page" disabled={doc.pages.length < 2} onClick={removePage} className={bar}><Trash2 className="h-4 w-4" /></button>
              <span className="h-8 w-px bg-forest/15" />
              <button type="button" aria-label="Zoom out" onClick={() => setZoom(Math.max(0.2, zoom / 1.2))} className={`${bar} max-sm:hidden`}><Minus className="h-4 w-4" /></button>
              <span className="w-11 text-center text-sm tabular-nums text-slate-700 max-sm:hidden">{Math.round(zoom * 100)}%</span>
              <button type="button" aria-label="Zoom in" onClick={() => setZoom(Math.min(3, zoom * 1.2))} className={bar}><Plus className="h-4 w-4" /></button>
              <button type="button" aria-label="Fit the page" title="Fit the page" onClick={() => setZoom(null)} className={bar}><Maximize className="h-4 w-4" /></button>
            </div>

            {toast && (
              <div key={toast.text} role="status" className={`toast-in absolute bottom-24 left-1/2 z-30 flex w-max max-w-[calc(100%-2rem)] items-center gap-4 rounded-md px-4 py-3 text-sm font-medium text-white shadow-lg ${toast.bad ? 'bg-red-800' : 'bg-forest'}`}>
                {toast.text}
                {toast.undo && <button type="button" onClick={() => { undo(); setToast(null) }} className="cursor-pointer font-bold text-marker underline underline-offset-4">Undo</button>}
              </div>
            )}
          </main>

          <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-forest/15 bg-white lg:block" aria-label="Style">
            <div key={chosen.length === 1 ? chosen[0].id : chosen.length} className="panel-in">{styleContent}</div>
          </aside>
        </div>

        {/* Phones and tablets: tabs along the bottom open a sheet */}
        {sheet && (
          <div className="sheet-in relative z-20 h-[46dvh] shrink-0 overflow-y-auto overscroll-contain border-t border-forest/20 bg-white lg:hidden">
            <button type="button" aria-label="Close panel" onClick={() => setSheet(false)} className="sticky top-2 z-10 float-right mr-2 mt-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-mist text-forest"><X className="h-4 w-4" /></button>
            {content(panel)}
          </div>
        )}
        <nav aria-label="Studio tools" className="grid shrink-0 grid-cols-4 border-t border-forest/15 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {([...tabs.slice(0, 2), ['style', chosen.length ? 'Change' : 'Page', SlidersHorizontal], tabs[2]] as typeof tabs).map(([id, label, I]) => {
            const on = sheet && panel === id
            return (
              <button key={id} type="button" aria-pressed={on} onClick={() => { setPanel(id); setSheet(!on) }} className={`flex h-14 cursor-pointer flex-col items-center justify-center gap-1 text-xs [@media(max-height:480px)]:h-10 [@media(max-height:480px)]:flex-row [@media(max-height:480px)]:gap-2 font-semibold ${on ? 'text-leaf' : 'text-slate-700'}`}>
                <I className="h-5 w-5" /> {label}
              </button>
            )
          })}
        </nav>

        {help && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-forest/50 p-4" onClick={() => setHelp(false)}>
            <div role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" className="menu-in w-full max-w-md rounded-lg bg-white p-6" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-forest">Shortcuts</h2>
                <button type="button" autoFocus aria-label="Close" onClick={() => setHelp(false)} className={bar}><X className="h-5 w-5" /></button>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
                {SHORTCUTS.map(([k, v]) => (
                  <React.Fragment key={k}><dt className="font-semibold text-slate-900">{k}</dt><dd className="text-slate-700">{v}</dd></React.Fragment>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>

      {/* Clean copies of every page, used for PDF, PNG and printing */}
      <div ref={exportRef} aria-hidden="true" className="studio-print">
        {doc.pages.map((p) => <PageView key={p.id} page={p} />)}
      </div>
    </>
  )
}
