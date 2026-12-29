import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { El, PAGE_H, PAGE_W, Page, TableEl, TextEl, cleanHtml } from './model'
import { ElementArt, PageBackdrop, boxStyle, textCss } from './PageView'

interface Box { x0: number; y0: number; x1: number; y1: number }

/** Outer bounds of an element, rotation included. */
export function boundsOf(el: El): Box {
  const a = (el.rot * Math.PI) / 180
  const w = Math.abs(el.w * Math.cos(a)) + Math.abs(el.h * Math.sin(a))
  const h = Math.abs(el.w * Math.sin(a)) + Math.abs(el.h * Math.cos(a))
  const cx = el.x + el.w / 2
  const cy = el.y + el.h / 2
  return { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 }
}
export function unionOf(els: El[]): Box {
  const b = els.map(boundsOf)
  return {
    x0: Math.min(...b.map((v) => v.x0)), y0: Math.min(...b.map((v) => v.y0)),
    x1: Math.max(...b.map((v) => v.x1)), y1: Math.max(...b.map((v) => v.y1)),
  }
}

function dragFrom(
  start: React.PointerEvent,
  move: (dx: number, dy: number, e: PointerEvent) => void,
  end: (moved: boolean) => void,
) {
  let moved = false
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== start.pointerId) return
    const dx = e.clientX - start.clientX
    const dy = e.clientY - start.clientY
    if (!moved && Math.hypot(dx, dy) < 4) return
    moved = true
    move(dx, dy, e)
  }
  // A second finger means pinch-zoom, so the drag gives way.
  const stop = (e: PointerEvent) => {
    if (e.type !== 'pointerdown' && e.pointerId !== start.pointerId) return
    window.removeEventListener('pointerdown', stop)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', stop)
    window.removeEventListener('pointercancel', stop)
    end(moved)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', stop)
  window.addEventListener('pointercancel', stop)
  setTimeout(() => window.addEventListener('pointerdown', stop, { once: true }))
}

interface CanvasProps {
  page: Page
  zoom: number
  selected: string[]
  editing: string | null
  fresh: string[]
  onSelect: (ids: string[]) => void
  onEdit: (id: string | null) => void
  onLive: (els: Map<string, Partial<El>>) => void
  onHold: () => void
  onRelease: () => void
  onCommit: (id: string, patch: Partial<El>) => void
}

const HANDLES: Array<[number, number, string]> = [
  [-1, -1, 'nwse-resize'], [1, -1, 'nesw-resize'], [1, 1, 'nwse-resize'], [-1, 1, 'nesw-resize'],
  [0, -1, 'ns-resize'], [1, 0, 'ew-resize'], [0, 1, 'ns-resize'], [-1, 0, 'ew-resize'],
]

export function Canvas(props: CanvasProps) {
  const { page, zoom, selected, editing, fresh, onSelect, onEdit, onLive, onHold, onRelease, onCommit } = props
  const [guides, setGuides] = useState<{ x: number[]; y: number[] }>({ x: [], y: [] })
  const [marquee, setMarquee] = useState<Box | null>(null)
  const [readout, setReadout] = useState('')
  const pageRef = useRef<HTMLDivElement | null>(null)
  const chosen = page.els.filter((e) => selected.includes(e.id))
  const single = chosen.length === 1 ? chosen[0] : null

  const withGroup = (id: string) => {
    const group = page.els.find((e) => e.id === id)?.group
    return group ? page.els.filter((e) => e.group === group).map((e) => e.id) : [id]
  }

  const startMove = (e: React.PointerEvent, el: El) => {
    if (e.button !== 0 || editing === el.id) return
    e.stopPropagation()
    if (editing) (document.activeElement as HTMLElement | null)?.blur()
    const members = withGroup(el.id)
    const wasSelected = selected.includes(el.id)
    let ids = selected
    if (e.shiftKey) {
      ids = wasSelected ? selected.filter((i) => !members.includes(i)) : [...selected, ...members]
      onSelect(ids)
    } else if (!wasSelected) {
      ids = members
      onSelect(ids)
    }
    const moving = page.els.filter((x) => ids.includes(x.id) && !x.locked)
    if (!moving.length || el.locked || !ids.includes(el.id)) return

    const start = unionOf(moving)
    const others = page.els.filter((x) => !ids.includes(x.id)).map(boundsOf)
    const m = page.border.margin
    const xs = [0, m, PAGE_W / 2, PAGE_W - m, PAGE_W, ...others.flatMap((b) => [b.x0, (b.x0 + b.x1) / 2, b.x1])]
    const ys = [0, m, PAGE_H / 2, PAGE_H - m, PAGE_H, ...others.flatMap((b) => [b.y0, (b.y0 + b.y1) / 2, b.y1])]
    const reach = 6 / zoom
    const snap = (a: number, b: number, lines: number[]) => {
      let best = { off: 0, at: null as number | null, d: reach }
      for (const p of [(a + b) / 2, a, b])
        for (const line of lines) {
          const d = Math.abs(line - p)
          if (d < best.d) best = { off: line - p, at: line, d }
        }
      return best
    }
    onHold()
    dragFrom(
      e,
      (px, py, ev) => {
        let dx = px / zoom
        let dy = py / zoom
        if (ev.shiftKey) Math.abs(dx) > Math.abs(dy) ? (dy = 0) : (dx = 0)
        const free = ev.ctrlKey || ev.metaKey
        const sx = free ? { off: 0, at: null } : snap(start.x0 + dx, start.x1 + dx, xs)
        const sy = free ? { off: 0, at: null } : snap(start.y0 + dy, start.y1 + dy, ys)
        dx += sx.off
        dy += sy.off
        setGuides({ x: sx.at === null ? [] : [sx.at], y: sy.at === null ? [] : [sy.at] })
        onLive(new Map(moving.map((x) => [x.id, { x: x.x + dx, y: x.y + dy }])))
      },
      (moved) => {
        setGuides({ x: [], y: [] })
        onRelease()
        if (moved || e.shiftKey || !wasSelected) return
        if (selected.length > members.length) onSelect(members)
        // On a touch screen, tapping selected text again starts typing.
        else if (e.pointerType === 'touch' && members.length === 1 && (el.type === 'text' || el.type === 'table')) onEdit(el.id)
      },
    )
  }

  const startResize = (e: React.PointerEvent, el: El, sx: number, sy: number) => {
    e.stopPropagation()
    e.preventDefault()
    const a = (el.rot * Math.PI) / 180
    const cos = Math.cos(a)
    const sin = Math.sin(a)
    const min = el.type === 'shape' ? 2 : 16
    onHold()
    dragFrom(
      e,
      (px, py, ev) => {
        const wx = px / zoom
        const wy = py / zoom
        let dw = (wx * cos + wy * sin) * sx
        let dh = (-wx * sin + wy * cos) * sy
        const corner = sx !== 0 && sy !== 0
        const patch: Partial<El> & { size?: number } = {}
        if (corner && (el.type === 'image' || el.type === 'text' || ev.shiftKey)) {
          const k = Math.max(min / el.w, 1 + (Math.abs(dw / el.w) > Math.abs(dh / el.h) ? dw / el.w : dh / el.h))
          dw = el.w * (k - 1)
          dh = el.h * (k - 1)
          if (el.type === 'text') patch.size = Math.max(5, Math.round(el.size * k * 10) / 10)
        }
        const w = Math.max(min, el.w + dw)
        const h = Math.max(el.type === 'shape' ? 1 : min, el.h + dh)
        const mx = ((w - el.w) / 2) * sx
        const my = ((h - el.h) / 2) * sy
        const cx = el.x + el.w / 2 + mx * cos - my * sin
        const cy = el.y + el.h / 2 + mx * sin + my * cos
        onLive(new Map([[el.id, { ...patch, w, h, x: cx - w / 2, y: cy - h / 2 } as Partial<El>]]))
        setReadout(`${Math.round(w)} × ${Math.round(h)}`)
      },
      () => {
        setReadout('')
        onRelease()
      },
    )
  }

  const startRotate = (e: React.PointerEvent, el: El) => {
    e.stopPropagation()
    e.preventDefault()
    const rect = pageRef.current!.getBoundingClientRect()
    const cx = rect.left + (el.x + el.w / 2) * zoom
    const cy = rect.top + (el.y + el.h / 2) * zoom
    onHold()
    dragFrom(
      e,
      (_x, _y, ev) => {
        let rot = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90
        const near = Math.round(rot / 15) * 15
        if (ev.shiftKey || Math.abs(rot - near) < 3) rot = near
        rot = Math.round(((rot + 540) % 360) - 180)
        onLive(new Map([[el.id, { rot }]]))
        setReadout(`${rot}°`)
      },
      () => {
        setReadout('')
        onRelease()
      },
    )
  }

  const startMarquee = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    if (editing) (document.activeElement as HTMLElement | null)?.blur()
    if (!e.shiftKey) onSelect([])
    if (e.pointerType === 'touch') return // a finger on empty space scrolls instead
    const rect = pageRef.current!.getBoundingClientRect()
    const x = (e.clientX - rect.left) / zoom
    const y = (e.clientY - rect.top) / zoom
    dragFrom(
      e,
      (px, py) => {
        const box = {
          x0: Math.min(x, x + px / zoom), x1: Math.max(x, x + px / zoom),
          y0: Math.min(y, y + py / zoom), y1: Math.max(y, y + py / zoom),
        }
        setMarquee(box)
        onSelect(
          page.els
            .filter((el) => {
              const b = boundsOf(el)
              return !el.locked && b.x0 < box.x1 && b.x1 > box.x0 && b.y0 < box.y1 && b.y1 > box.y0
            })
            .flatMap((el) => withGroup(el.id))
            .filter((id, i, all) => all.indexOf(id) === i),
        )
      },
      () => setMarquee(null),
    )
  }

  const hair = 1 / zoom
  const grip = 11 / zoom
  return (
    <div
      className="studio-stage grid min-h-full min-w-full place-items-center p-5 sm:p-8"
      style={{ width: 'max-content' }}
      onPointerDown={startMarquee}
    >
      <div style={{ width: PAGE_W * zoom, height: PAGE_H * zoom }}>
        <div
          ref={pageRef}
          data-testid="studio-page"
          className="relative origin-top-left select-none text-black shadow-[0_2px_4px_rgba(13,59,41,.12),0_18px_50px_rgba(13,59,41,.2)]"
          style={{ width: PAGE_W, height: PAGE_H, background: page.bg, transform: `scale(${zoom})` }}
        >
          <div className="absolute inset-0 overflow-hidden">
            <PageBackdrop page={page} />
            {page.els.map((el) => (
              <CanvasElement
                key={el.id}
                el={el}
                isNew={fresh.includes(el.id)}
                editing={editing === el.id}
                onPointerDown={(e) => startMove(e, el)}
                onDoubleClick={() => {
                  if (!el.locked && (el.type === 'text' || el.type === 'table')) onEdit(el.id)
                }}
                onMeasure={(h) => onLive(new Map([[el.id, { h }]]))}
                onDone={(patch) => {
                  if (patch) onCommit(el.id, patch)
                  onEdit(null)
                }}
              />
            ))}
          </div>

          {/* Selection, guides and handles sit above the page and never export */}
          <div className="pointer-events-none absolute inset-0">
            {guides.x.map((x) => (
              <i key={`x${x}`} className="absolute -top-10 -bottom-10 bg-[#e11d74]" style={{ left: x - hair / 2, width: hair }} />
            ))}
            {guides.y.map((y) => (
              <i key={`y${y}`} className="absolute -left-10 -right-10 bg-[#e11d74]" style={{ top: y - hair / 2, height: hair }} />
            ))}
            {marquee && (
              <i
                className="absolute border-leaf bg-leaf/10"
                style={{ left: marquee.x0, top: marquee.y0, width: marquee.x1 - marquee.x0, height: marquee.y1 - marquee.y0, borderWidth: hair }}
              />
            )}
            {chosen.map((el) => (
              <div
                key={el.id}
                className="absolute"
                style={{
                  left: el.x, top: el.y, width: el.w, height: el.h,
                  transform: el.rot ? `rotate(${el.rot}deg)` : undefined,
                  outline: `${(editing === el.id ? 2.5 : 1.5) * hair}px ${el.locked ? 'dashed' : 'solid'} var(--color-leaf)`,
                  outlineOffset: 2 * hair,
                }}
              >
                {single && !el.locked && !editing && (
                  <>
                    {HANDLES.filter(([sx, sy]) =>
                      el.type === 'text' ? sy === 0 || sx !== 0
                        : el.type === 'shape' && el.shape === 'line' ? sy === 0
                          : true,
                    )
                      .filter(([sx, sy]) => sx !== 0 && sy !== 0 ? true : (sx ? el.h : el.w) * zoom > 34 || (el.type === 'shape' && el.shape === 'line'))
                      .map(([sx, sy, cursor]) => (
                        <span
                          key={`${sx}${sy}`}
                          data-handle={`${sx},${sy}`}
                          onPointerDown={(e) => startResize(e, el, sx, sy)}
                          className="studio-handle pointer-events-auto absolute rounded-full border-leaf bg-white"
                          style={{
                            width: grip, height: grip, borderWidth: 2 * hair, cursor,
                            left: `calc(${((sx + 1) / 2) * 100}% - ${grip / 2 - sx * 2 * hair}px)`,
                            top: `calc(${((sy + 1) / 2) * 100}% - ${grip / 2 - sy * 2 * hair}px)`,
                          }}
                        />
                      ))}
                    <span
                      data-handle="rotate"
                      onPointerDown={(e) => startRotate(e, el)}
                      className="studio-handle pointer-events-auto absolute rounded-full bg-leaf"
                      style={{
                        width: grip, height: grip, cursor: 'grab', left: `calc(50% - ${grip / 2}px)`,
                        ...(el.y * zoom > 34 ? { top: -28 * hair } : { bottom: -28 * hair }),
                      }}
                    />
                  </>
                )}
                {readout && single && (
                  <span
                    className="absolute rounded bg-forest font-sans font-semibold text-white"
                    style={{ left: '50%', bottom: -32 * hair, transform: 'translateX(-50%)', fontSize: 12 * hair, padding: `${2 * hair}px ${7 * hair}px`, whiteSpace: 'nowrap' }}
                  >
                    {readout}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function CanvasElement({
  el, isNew, editing, onPointerDown, onDoubleClick, onMeasure, onDone,
}: {
  el: El
  isNew: boolean
  editing: boolean
  onPointerDown: (e: React.PointerEvent) => void
  onDoubleClick: () => void
  onMeasure: (h: number) => void
  onDone: (patch: Partial<El> | null) => void
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const grows = el.type === 'text' || el.type === 'table'

  // Text and tables grow with their content; keep the stored height in step.
  useLayoutEffect(() => {
    if (!grows || editing) return
    const art = ref.current?.querySelector<HTMLElement>('.studio-text, table')
    if (!art) return
    const check = () => {
      const h = art.offsetHeight
      if (el.type === 'text' ? Math.abs(h - el.h) > 0.6 : h > el.h + 1.5) onMeasure(h)
    }
    check()
    let live = true
    document.fonts.ready.then(() => live && check())
    return () => {
      live = false
    }
  })

  const hollow =
    el.type === 'shape' && el.shape !== 'line' && el.fill === 'transparent' && el.strokeWidth > 0
  const isLine = el.type === 'shape' && el.shape === 'line'
  return (
    <div
      ref={ref}
      data-el={el.id}
      data-type={el.type}
      onPointerDown={hollow || isLine ? undefined : onPointerDown}
      onDoubleClick={onDoubleClick}
      style={{
        ...boxStyle(el),
        cursor: editing ? 'text' : el.locked ? 'default' : 'move',
        touchAction: editing || el.locked ? undefined : 'none',
        pointerEvents: hollow || isLine ? 'none' : undefined,
      }}
    >
      <div className={`h-full ${isNew ? 'studio-pop' : ''}`}>
        {editing && el.type === 'text' ? (
          <TextEditor el={el} onDone={onDone} />
        ) : editing && el.type === 'table' ? (
          <TableEditor el={el} onDone={onDone} />
        ) : (
          <ElementArt el={el} />
        )}
      </div>
      {hollow && (
        <svg onPointerDown={onPointerDown} className="absolute inset-0 h-full w-full overflow-visible" style={{ touchAction: 'none' }}>
          <rect width="100%" height="100%" fill="none" stroke="transparent" strokeWidth={14} pointerEvents="stroke" />
        </svg>
      )}
      {isLine && <div onPointerDown={onPointerDown} className="pointer-events-auto absolute -inset-y-2 inset-x-0" style={{ touchAction: 'none' }} />}
    </div>
  )
}

const STYLES = [['b', 'bold'], ['i', 'italic'], ['u', 'underline']] as const

/** While typing, whole-box styles become tags so parts of the text can differ. */
function wrapStyles(el: TextEl): string {
  return STYLES.reduce((html, [tag, key]) => (el[key] ? `<${tag}>${html}</${tag}>` : html), el.html)
}
/** Afterwards, a tag around everything goes back to being a whole-box style. */
function unwrapStyles(html: string): Partial<TextEl> {
  const out: Partial<TextEl> = { bold: false, italic: false, underline: false }
  for (let again = true; again; ) {
    again = false
    for (const [tag, key] of STYLES) {
      const inner = html.match(new RegExp(`^<${tag}>((?:(?!</?${tag}>).)*)</${tag}>$`, 's'))
      if (inner) {
        html = inner[1]
        out[key] = true
        again = true
      }
    }
  }
  return { ...out, html }
}

function TextEditor({ el, onDone }: { el: TextEl; onDone: (patch: Partial<El> | null) => void }) {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const node = ref.current!
    node.innerHTML = wrapStyles(el)
    node.focus()
    document.getSelection()?.selectAllChildren(node)
    // The element is only read once, when editing starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={ref}
      role="textbox"
      aria-label="Edit text"
      aria-multiline="true"
      contentEditable
      suppressContentEditableWarning
      className="cursor-text select-text outline-none"
      style={textCss({ ...el, bold: false, italic: false, underline: false })}
      onBlur={() => onDone(unwrapStyles(cleanHtml(ref.current!.innerHTML)) as Partial<El>)}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Escape') ref.current?.blur()
        if (e.key === 'Enter') {
          e.preventDefault()
          document.execCommand('insertLineBreak')
        }
      }}
      onPaste={(e) => {
        e.preventDefault()
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
      }}
    />
  )
}

function TableEditor({ el, onDone }: { el: TableEl; onDone: (patch: Partial<El> | null) => void }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const read = () => {
    const cells = el.cells.map((row) => [...row])
    ref.current?.querySelectorAll<HTMLElement>('[data-cell]').forEach((td) => {
      const [r, c] = td.dataset.cell!.split('-').map(Number)
      cells[r][c] = td.innerText.replace(/\n$/, '').replace(/^\u00a0$/, '')
    })
    return cells
  }
  useEffect(() => {
    const cells = [...ref.current!.querySelectorAll<HTMLElement>('[data-cell]')]
    cells.forEach((td) => {
      td.contentEditable = 'plaintext-only'
      if (td.contentEditable !== 'plaintext-only') td.contentEditable = 'true'
      td.style.cursor = 'text'
      td.style.userSelect = 'text'
    })
    const first = cells[el.headRow ? el.cells[0].length : 0] ?? cells[0]
    first?.focus()
    document.getSelection()?.selectAllChildren(first)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      ref={ref}
      className="h-full [&_td:focus]:outline-2 [&_td:focus]:-outline-offset-2 [&_td:focus]:outline-leaf"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onDone({ cells: read() } as Partial<El>)
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Escape') (document.activeElement as HTMLElement).blur()
        if (e.key === 'Tab') {
          const cells = [...ref.current!.querySelectorAll<HTMLElement>('[data-cell]')]
          const next = cells[cells.indexOf(document.activeElement as HTMLElement) + (e.shiftKey ? -1 : 1)]
          if (next) {
            e.preventDefault()
            next.focus()
            document.getSelection()?.selectAllChildren(next)
          }
        }
      }}
    >
      <ElementArt el={el} />
    </div>
  )
}
