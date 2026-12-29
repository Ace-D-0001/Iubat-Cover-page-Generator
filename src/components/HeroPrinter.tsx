import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { CoverPageData, DEFAULT_COVER_DATA, DocType, TEMPLATES, TemplateId } from '../types/coverPage'
import { CoverThumbnail } from './CoverPagePreview'
import { Navigate, RouteLink } from './RouteLink'

const PRINT_MS = 1600
const HOLD_MS = 2400

interface Demo { template: TemplateId; docType: DocType; name: string; id: string; topic: string; code: string; course: string }

/** Made-up details the printer types and prints. They never touch the student's own draft. */
const DEMOS: Demo[] = [
  { template: 'classic', docType: 'assignment', name: 'Ayesha Rahman', id: '23303001', topic: 'Smart Irrigation Systems', code: 'CSE 101', course: 'Introduction to Computer Science' },
  { template: 'band', docType: 'project', name: 'Tanvir Hasan', id: '23303002', topic: 'Library Management System', code: 'CSE 310', course: 'Software Engineering' },
  { template: 'labtable', docType: 'lab', name: 'Nusrat Jahan', id: '23303003', topic: 'Verification of Ohm’s Law', code: 'PHY 101', course: 'Physics Lab' },
  { template: 'double', docType: 'assignment', name: 'Rafiul Islam', id: '23303004', topic: 'Marketing Mix of a Local Brand', code: 'MKT 201', course: 'Principles of Marketing' },
  { template: 'details', docType: 'lab', name: 'Farhana Akter', id: '23303005', topic: 'Soil Moisture Test', code: 'AGR 105', course: 'Soil Science Lab' },
]

const toCover = (d: Demo): CoverPageData => ({
  ...DEFAULT_COVER_DATA,
  template: d.template,
  docType: d.docType,
  showNumber: d.docType === 'lab',
  topic: d.topic,
  courseCode: d.code,
  courseName: d.course,
  submittedTo: { ...DEFAULT_COVER_DATA.submittedTo, name: 'Course Teacher' },
  submittedBy: { ...DEFAULT_COVER_DATA.submittedBy, single: { sl: '', name: d.name, id: d.id } },
})

/**
 * The first print is already running in the prerendered HTML when React takes
 * over. Starting part-way in keeps it from playing twice.
 */
function firstDelay(): number {
  if (typeof window === 'undefined') return 0
  const paint = performance.getEntriesByName('first-contentful-paint')[0]?.startTime
  const since = paint === undefined ? 0 : performance.now() - paint
  return since < 4000 ? Math.min(since, PRINT_MS) : 0
}

/** The printer's little screen. Types name, ID and topic one after another. */
function Screen({ demo, typing, printing, running, onTyped }: { demo: Demo; typing: boolean; printing: boolean; running: boolean; onTyped: () => void }) {
  const lines = useMemo(() => [['Name', demo.name], ['ID', demo.id], ['Topic', demo.topic]], [demo])
  const [at, setAt] = useState({ line: 0, chars: 0 })

  useEffect(() => {
    if (typing) setAt({ line: 0, chars: 0 })
  }, [typing, demo])
  useEffect(() => {
    if (!typing || !running) return
    const full = at.chars >= lines[at.line][1].length
    const timer = setTimeout(
      () => {
        if (!full) setAt((a) => ({ ...a, chars: a.chars + 1 }))
        else if (at.line < lines.length - 1) setAt((a) => ({ line: a.line + 1, chars: 0 }))
        else onTyped()
      },
      full ? 420 : 55,
    )
    return () => clearTimeout(timer)
  }, [at, typing, running, lines, onTyped])

  const [label, text] = typing ? lines[at.line] : [printing ? 'Printing' : 'Printed', demo.topic]
  return (
    <span className="flex h-9 min-w-0 flex-1 items-center overflow-hidden whitespace-nowrap rounded-md bg-[#07261a] px-3 text-sm text-[#c9f5d9]">
      <span className="mr-2 text-[#c9f5d9]/65">{label}</span>
      <span className="truncate font-semibold">{typing ? text.slice(0, at.chars) : text}</span>
      {typing && <i className="caret ml-px h-4 w-[2px] shrink-0 bg-marker" />}
    </span>
  )
}

interface HeroPrinterProps {
  onNavigate: Navigate
  onPickTemplate: (id: TemplateId) => void
}

export function HeroPrinter({ onNavigate, onPickTemplate }: HeroPrinterProps) {
  const [skip] = useState(firstDelay)
  const [job, setJob] = useState(0) // how many covers have been printed so far
  const [phase, setPhase] = useState<'print' | 'hold' | 'type'>('print')
  const [paused, setPaused] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const stage = useRef<HTMLDivElement | null>(null)
  const running = !paused && onScreen

  const covers = useMemo(() => DEMOS.map(toCover), [])
  const current = job % DEMOS.length
  const next = (job + 1) % DEMOS.length
  const design = TEMPLATES.find((t) => t.id === DEMOS[current].template)!

  // Stay still for people who ask for less motion, and rest while out of sight.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true)
    const watch = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    if (stage.current) watch.observe(stage.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (phase === 'print') {
      const timer = setTimeout(() => setPhase('hold'), PRINT_MS - (job === 0 ? skip : 0))
      return () => clearTimeout(timer)
    }
    if (phase === 'hold' && running) {
      const timer = setTimeout(() => setPhase('type'), HOLD_MS)
      return () => clearTimeout(timer)
    }
  }, [phase, job, skip, running])

  const onTyped = useCallback(() => {
    setJob((j) => j + 1)
    setPhase('print')
  }, [])

  const delay = job === 0 ? { animationDelay: `-${Math.round(skip)}ms` } : undefined
  return (
    <section className="overflow-hidden bg-marker text-forest">
      <div className="mx-auto grid max-w-6xl items-center gap-x-12 px-4 pt-9 sm:px-6 sm:pt-12 md:grid-cols-[1.15fr_1fr] md:pt-8 lg:pt-10">
        <div className="text-center md:pb-10 md:text-left">
          <h1 className="mx-auto max-w-[15ch] font-display text-[2.6rem] font-bold leading-[1.02] tracking-tight sm:text-5xl md:mx-0 lg:text-[4rem]">
            Make your IUBAT cover page
          </h1>
          <p className="mx-auto mt-4 max-w-[44ch] leading-relaxed text-forest/90 sm:text-lg md:mx-0">
            Assignment, lab report, project or practicum. Fill in your details and download the A4
            PDF. Free, with no sign-up.
          </p>
          <RouteLink
            to="editor"
            onNavigate={onNavigate}
            className="press mt-6 inline-flex h-13 items-center justify-center rounded-md bg-forest px-7 text-base font-bold text-white hover:bg-[#07261a] max-sm:w-full"
          >
            Start my cover page
          </RouteLink>
        </div>

        <div ref={stage} className="relative mx-auto mt-8 w-full max-w-[290px] sm:max-w-[310px] md:mt-0 lg:max-w-[370px]">
          <RouteLink
            to="editor"
            onNavigate={() => onPickTemplate(design.id)}
            aria-label={`Open the editor with the ${design.name} design`}
            className="group block"
          >
            <span aria-hidden="true" className="block">
              {/* Paper tray */}
              <span className="relative mx-auto block h-6 w-[62%] sm:h-8">
                <i className="absolute inset-x-1.5 top-0 h-14 bg-white/75" />
                <i key={job} style={delay} className="paper-load absolute inset-x-0 top-1.5 h-14 bg-white" />
              </span>

              {/* Body */}
              <span className={`relative z-10 block rounded-t-2xl rounded-b-lg bg-forest px-3 pt-3 pb-5 shadow-[0_12px_22px_rgba(13,59,41,.3)] ${phase === 'print' ? 'printer-hum' : ''}`}>
                <span className="flex items-center gap-2.5">
                  <Screen demo={DEMOS[phase === 'type' ? next : current]} typing={phase === 'type'} printing={phase === 'print'} running={running} onTyped={onTyped} />
                  <i className={`h-2.5 w-2.5 shrink-0 rounded-full ${phase === 'print' ? 'led-blink bg-marker' : 'bg-[#4ade80]'}`} />
                </span>
                <i className="absolute inset-x-4 bottom-1.5 h-2 rounded-full bg-[#04170f]" />
              </span>

              {/* Paper */}
              <span className="relative -mx-6 -mt-2 block h-[330px] overflow-hidden px-10 sm:h-[370px] lg:h-[446px]">
                {job > 0 && (
                  <span key={`out${job}`} className="paper-out absolute inset-x-10 top-0 block">
                    <CoverThumbnail data={covers[(job - 1) % covers.length]} initialScale={0.33} />
                  </span>
                )}
                <span
                  key={job}
                  style={delay}
                  className="paper-feed vt-cover relative block shadow-[0_0_0_1px_rgba(13,59,41,.12),0_8px_20px_rgba(13,59,41,.28)]"
                >
                  <CoverThumbnail data={covers[current]} initialScale={0.33} />
                </span>
                <i className="absolute inset-x-10 top-0 h-7 bg-linear-to-b from-black/35 to-transparent" />
              </span>
            </span>
          </RouteLink>
          <button
            type="button"
            aria-label={paused ? 'Play the printer animation' : 'Pause the printer animation'}
            title={paused ? 'Play' : 'Pause'}
            onClick={() => setPaused((p) => !p)}
            className="press absolute -right-3 bottom-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-forest/70 hover:bg-forest/12 hover:text-forest lg:-right-12"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </section>
  )
}
