import React, { useRef, useState } from 'react'

interface Piece { id: string; x: number; y: number; w: number; h: number; art: React.ReactNode }

// Positions are percentages of the sheet, so the demo scales with it.
const START: Piece[] = [
  { id: 'logo', x: 39, y: 8, w: 22, h: 24, art: <img src="/iubat-logo.png" alt="" draggable={false} className="h-full w-full object-contain" /> },
  { id: 'title', x: 58, y: 44, w: 36, h: 13, art: <span className="cover-serif whitespace-nowrap text-[clamp(1rem,4.4cqw,1.6rem)] font-bold">Lab Report</span> },
  { id: 'bangla', x: 5, y: 41, w: 33, h: 13, art: <span className="cover-serif whitespace-nowrap text-[clamp(.8rem,3.2cqw,1.15rem)]">Your name, your ID</span> },
  { id: 'line', x: 22, y: 63, w: 56, h: 4, art: <span className="block w-full border-t-4 border-double border-[#1b5e20]" /> },
  { id: 'stamp', x: 8, y: 74, w: 26, h: 15, art: <span className="flex h-full w-full items-center justify-center rounded-full bg-[#1b5e20] text-[clamp(.7rem,2.6cqw,.95rem)] font-bold text-white">BCSE</span> },
]

/** A tiny working piece of the studio: every part can be dragged and snaps to the middle. */
export function StudioDemo() {
  const [pieces, setPieces] = useState(START)
  const [active, setActive] = useState('title')
  const [guide, setGuide] = useState(false)
  const [touched, setTouched] = useState(false)
  const sheet = useRef<HTMLDivElement | null>(null)

  const place = (id: string, x: number, y: number) =>
    setPieces((all) => all.map((p) => (p.id === id ? { ...p, x, y } : p)))
  const clamp = (v: number, size: number) => Math.min(100 - size, Math.max(0, v))

  const start = (e: React.PointerEvent<HTMLDivElement>, p: Piece) => {
    const box = sheet.current!.getBoundingClientRect()
    const node = e.currentTarget
    node.setPointerCapture(e.pointerId)
    setActive(p.id)
    setTouched(true)
    const from = { x: e.clientX, y: e.clientY }
    const move = (ev: PointerEvent) => {
      let x = clamp(p.x + ((ev.clientX - from.x) / box.width) * 100, p.w)
      const y = clamp(p.y + ((ev.clientY - from.y) / box.height) * 100, p.h)
      const snapped = Math.abs(x + p.w / 2 - 50) < 1.8
      if (snapped) x = 50 - p.w / 2
      setGuide(snapped)
      place(p.id, x, y)
    }
    const end = () => {
      setGuide(false)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', end)
      node.removeEventListener('pointercancel', end)
    }
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerup', end)
    node.addEventListener('pointercancel', end)
  }

  return (
    <div className="mx-auto w-full max-w-[540px]">
      <div
        ref={sheet}
        className="relative aspect-[5/4] w-full bg-white shadow-[0_24px_50px_rgba(13,59,41,.28)] [container-type:inline-size]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 border-[3px] border-double border-[#1b5e20]" />
        {guide && <i className="absolute inset-y-0 left-1/2 w-px bg-[#e11d74]" />}
        {pieces.map((p) => (
          <div
            key={p.id}
            onPointerDown={(e) => start(e, p)}
            className={`absolute flex cursor-grab touch-none select-none items-center justify-center text-black active:cursor-grabbing ${
              active === p.id ? 'outline-2 outline-offset-2 outline-leaf' : 'hover:outline-1 hover:outline-offset-2 hover:outline-leaf/60'
            }`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, height: `${p.h}%` }}
          >
            {p.art}
            {active === p.id &&
              ['-left-2 -top-2', '-right-2 -top-2', '-left-2 -bottom-2', '-right-2 -bottom-2'].map((c) => (
                <i key={c} className={`absolute h-2.5 w-2.5 rounded-full border-2 border-leaf bg-white ${c}`} />
              ))}
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center justify-between gap-4 text-sm font-medium">
        {touched ? 'That is how the studio feels.' : 'Try it here: drag “Lab Report” to the middle.'}
        {touched && (
          <button type="button" onClick={() => { setPieces(START); setTouched(false) }} className="cursor-pointer font-semibold underline underline-offset-4">
            Put it back
          </button>
        )}
      </p>
    </div>
  )
}
