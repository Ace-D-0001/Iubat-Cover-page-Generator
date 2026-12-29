import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  AlertTriangle,
  Check,
  Download,
  Eye,
  Image as ImageIcon,
  Move,
  Pencil,
  Printer,
  Share2,
} from 'lucide-react'
import { CoverPageForm } from './components/CoverPageForm'
import {
  A4_HEIGHT,
  A4_WIDTH,
  CoverPagePreview,
  CoverThumbnail,
} from './components/CoverPagePreview'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LandingPage } from './components/LandingPage'
import { PageGuide } from './components/PageGuide'
import { InAppNotice } from './components/InAppNotice'
import { SamplesPage } from './components/SamplesPage'
import { StudioIntro } from './components/StudioIntro'
import { SupportPage } from './components/SupportPage'
import {
  EDITOR_ROUTES,
  PAGES,
  PageRoute,
  ROUTE_PATHS,
  SITE_URL,
  routeFromPath,
} from './config/site'
import { saveFile, sheetToPng, sheetsToPdf } from './exporter'
import {
  Memory,
  clearSaved,
  exportFileName,
  loadMemory,
  loadSavedData,
  rememberDetails,
  sampleFields,
  saveData,
} from './lib'
import {
  CoverPageData,
  DEFAULT_COVER_DATA,
  TEMPLATES,
  TemplateId,
} from './types/coverPage'

const isServer = typeof window === 'undefined'
const Studio = lazy(() => import('./studio/Studio'))

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Change the page with the browser's view transition, where it has one. */
function withTransition(update: () => void) {
  if (calm() || !document.startViewTransition || document.hidden) return update()
  document.startViewTransition(() => flushSync(update))
}

/** Each cover page URL opens the editor set up for that kind of page. */
function applyRoute(route: PageRoute, data: CoverPageData): CoverPageData {
  switch (route) {
    case 'assignment':
      return { ...data, docType: 'assignment' }
    case 'group':
      return {
        ...data,
        docType: data.docType === 'index' ? 'assignment' : data.docType,
        submittedBy: { ...data.submittedBy, mode: 'group' },
      }
    case 'lab':
      return { ...data, docType: 'lab' }
    case 'project':
      return { ...data, docType: 'project' }
    case 'practicum':
      return { ...data, docType: 'practicum', template: 'formal' }
    case 'index':
      return { ...data, docType: 'index' }
    default:
      return data
  }
}

type Busy = 'pdf' | 'png' | 'share' | null

export function App({ initialRoute }: { initialRoute?: PageRoute }) {
  const [currentPage, setCurrentPage] = useState<PageRoute>(
    () => initialRoute ?? routeFromPath(window.location.pathname, window.location.hash),
  )
  const [data, setData] = useState<CoverPageData>(() =>
    applyRoute(currentPage, isServer ? DEFAULT_COVER_DATA : loadSavedData()),
  )
  const [memory, setMemory] = useState<Memory>(() =>
    isServer ? { teachers: [], courses: [] } : loadMemory(),
  )
  const [busy, setBusy] = useState<Busy>(null)
  const [done, setDone] = useState('')
  const [error, setError] = useState('')
  const [showPreview, setShowPreview] = useState(false) // phones only
  const [isOverflowing, setIsOverflowing] = useState(false)
  const [previewScale, setPreviewScale] = useState(0.65)
  const [openInStudio, setOpenInStudio] = useState(false)

  const previewWrapperRef = useRef<HTMLDivElement | null>(null)
  const sheetRef = useRef<HTMLDivElement | null>(null)

  const isEditorPage = EDITOR_ROUTES.includes(currentPage)
  const page = PAGES[currentPage]

  const navigate = useCallback((next: PageRoute) => {
    if (window.location.pathname !== ROUTE_PATHS[next]) {
      window.history.pushState({}, '', ROUTE_PATHS[next])
    }
    withTransition(() => {
      setData((prev) => applyRoute(next, prev))
      setCurrentPage(next)
      setShowPreview(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }, [])

  const changeTemplate = (template: TemplateId) => {
    setData((prev) => ({ ...prev, template }))
    if (!calm())
      previewWrapperRef.current?.animate(
        [
          { opacity: 0.2, transform: 'translateY(18px) rotate(-0.7deg)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' },
      )
  }

  useEffect(() => {
    const onPopState = () => {
      const next = routeFromPath(window.location.pathname, window.location.hash)
      setData((prev) => applyRoute(next, prev))
      setCurrentPage(next)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // The prerendered HTML already has these; this keeps them right after in-app navigation.
  useEffect(() => {
    const url = `${SITE_URL}${page.path}`
    document.title = page.title
    const meta = (selector: string, value: string) =>
      document.querySelector(selector)?.setAttribute('content', value)
    meta('meta[name="description"]', page.description)
    meta('meta[name="robots"]', page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
    meta('meta[property="og:title"]', page.title)
    meta('meta[property="og:description"]', page.description)
    meta('meta[property="og:url"]', url)
    meta('meta[name="twitter:title"]', page.title)
    meta('meta[name="twitter:description"]', page.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  }, [page])

  useEffect(() => saveData(data), [data])

  useEffect(() => {
    if (!isEditorPage) return
    const el = previewWrapperRef.current
    if (!el) return
    const update = () => setPreviewScale(Math.min(1, el.clientWidth / A4_WIDTH))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isEditorPage])

  const renderPdf = () => {
    if (!sheetRef.current) throw new Error('Cover page is not ready')
    return sheetsToPdf([sheetRef.current], `${data.courseCode} cover page`.trim())
  }

  const run = async (kind: Exclude<Busy, null>, message: string, work: () => Promise<void>) => {
    if (busy) return
    setBusy(kind)
    setError('')
    try {
      await work()
      setMemory(rememberDetails(data))
      setDone(message)
      setTimeout(() => setDone(''), 2500)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return // share sheet closed
      console.error(err)
      setError('The file could not be made. Try Print, then choose Save as PDF.')
    } finally {
      setBusy(null)
    }
  }

  const downloadPdf = () =>
    run('pdf', 'PDF downloaded', async () => {
      const pdf = await renderPdf()
      await pdf.save(exportFileName(data, 'pdf'), { returnPromise: true })
    })

  const downloadPng = () =>
    run('png', 'PNG downloaded', async () => {
      if (!sheetRef.current) throw new Error('Cover page is not ready')
      saveFile(await sheetToPng(sheetRef.current), exportFileName(data, 'png'))
    })

  const share = () =>
    run('share', 'Done', async () => {
      const pdf = await renderPdf()
      const name = exportFileName(data, 'pdf')
      const file = new File([pdf.output('blob')], name, { type: 'application/pdf' })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: 'IUBAT cover page', files: [file] })
      } else {
        await pdf.save(name, { returnPromise: true })
      }
    })

  const print = () => {
    setMemory(rememberDetails(data))
    window.print()
  }

  const missing = useMemo(() => sampleFields(data), [data])
  const pdfLabel = busy === 'pdf' ? 'Making PDF…' : done || 'Download PDF'
  const secondary =
    'press inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:border-leaf disabled:opacity-60'
  const primary =
    'press inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md bg-leaf px-4 sm:px-5 text-sm font-bold text-white hover:bg-forest disabled:opacity-70'

  const otherActions = (
    <>
      <button type="button" onClick={share} disabled={!!busy} className={secondary}>
        <Share2 className="h-4 w-4" /> Share
      </button>
      <button type="button" onClick={downloadPng} disabled={!!busy} className={secondary}>
        <ImageIcon className="h-4 w-4" /> PNG
      </button>
      <button type="button" onClick={print} className={secondary}>
        <Printer className="h-4 w-4" /> Print
      </button>
    </>
  )
  const pdfButton = (
    <button type="button" onClick={downloadPdf} disabled={!!busy} className={`${primary} max-lg:flex-1`}>
      {done ? <Check className="tick-in h-4 w-4" /> : <Download className="h-4 w-4" />}
      <span aria-live="polite">{pdfLabel}</span>
    </button>
  )

  if (currentPage === 'studio') {
    const intro = <StudioIntro onNavigate={navigate} />
    if (isServer) return intro
    return (
      <Suspense fallback={intro}>
        <InAppNotice />
        <Studio
          cover={data}
          openCover={openInStudio}
          onOpened={() => setOpenInStudio(false)}
          onNavigate={navigate}
        />
      </Suspense>
    )
  }

  return (
    <div className={`flex min-h-screen flex-col ${isEditorPage ? 'has-export-bar' : ''}`}>
      <InAppNotice />
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        editorActions={
          isEditorPage ? (
            <>
              {otherActions}
              {pdfButton}
            </>
          ) : undefined
        }
      />

      {currentPage === 'home' && (
        <LandingPage
          onNavigate={navigate}
          onPickTemplate={(template: TemplateId) => {
            flushSync(() => setData((prev) => ({
              ...prev,
              template,
              docType:
                template === 'labtable'
                  ? 'lab'
                  : prev.docType === 'index'
                    ? 'assignment'
                    : prev.docType,
            })))
            navigate('editor')
          }}
        />
      )}

      {currentPage === 'samples' && <SamplesPage onNavigate={navigate} />}

      {currentPage === 'support' && <SupportPage onNavigate={navigate} />}

      {isEditorPage && (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className={`no-print mb-6 ${showPreview ? 'max-lg:hidden' : ''}`}>
            <h1 className="font-display text-3xl font-bold tracking-tight text-forest sm:text-4xl">
              {page.heading ?? 'IUBAT cover page editor'}
            </h1>
            <p className="mt-2 max-w-[68ch] text-slate-700">
              {page.intro ?? 'Fill in your details and check the page as you type.'}
            </p>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div className={`no-print min-w-0 space-y-6 ${showPreview ? 'max-lg:hidden' : ''}`}>
              {data.docType !== 'index' && (
                <TemplatePicker
                  data={data}
                  onPick={changeTemplate}
                />
              )}
              <CoverPageForm
                data={data}
                memory={memory}
                onChange={setData}
                onResetAll={() => {
                  clearSaved()
                  setMemory({ teachers: [], courses: [] })
                  setData(applyRoute(currentPage, DEFAULT_COVER_DATA))
                }}
              />
            </div>

            <div className={`min-w-0 lg:sticky lg:top-20 ${showPreview ? '' : 'mobile-parked'}`}>
              {(isOverflowing || missing.length > 0 || error) && (
                <div className="no-print mb-3 space-y-2 text-sm" role="status">
                  {error && <Notice strong>{error}</Notice>}
                  {isOverflowing && (
                    <Notice strong>
                      This does not fit on one A4 page. Shorten something, or make the text or logo
                      smaller under Text size and logo.
                    </Notice>
                  )}
                  {missing.length > 0 && <Notice>Still sample text: {missing.join(', ')}.</Notice>}
                </div>
              )}
              <div
                ref={previewWrapperRef}
                className="print-container vt-cover mx-auto w-full lg:max-w-[calc((100vh-10.5rem)*0.707)]"
              >
                <div
                  className="a4-scale-wrapper overflow-hidden shadow-[0_0_0_1px_rgba(13,59,41,.15),0_8px_28px_rgba(13,59,41,.14)]"
                  style={{ width: A4_WIDTH * previewScale, height: A4_HEIGHT * previewScale }}
                >
                  <div
                    className="a4-scale-wrapper"
                    style={{
                      transform: `scale(${previewScale})`,
                      transformOrigin: 'top left',
                      width: A4_WIDTH,
                      height: A4_HEIGHT,
                    }}
                  >
                    <CoverPagePreview
                      data={data}
                      sheetRef={sheetRef}
                      onOverflowChange={setIsOverflowing}
                    />
                  </div>
                </div>
              </div>
              <div className="no-print mt-4 grid grid-cols-3 gap-2 lg:hidden">{otherActions}</div>
              <button
                type="button"
                onClick={() => {
                  setOpenInStudio(true)
                  navigate('studio')
                }}
                className="no-print press mx-auto mt-4 flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold text-leaf underline underline-offset-4 hover:text-forest"
              >
                <Move className="h-4 w-4" /> Move things around in Cover Studio
              </button>
            </div>
          </div>

          <PageGuide route={currentPage} onNavigate={navigate} />
        </main>
      )}

      <Footer onNavigate={navigate} />

      {isEditorPage && (
        <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-forest/20 bg-white px-4 pt-2.5 pb-[max(.625rem,env(safe-area-inset-bottom))] lg:hidden">
          {(error || (isOverflowing && !showPreview)) && (
            <p className="mb-2 text-sm font-medium text-red-800" role="alert">
              {error || 'This does not fit on one page. Tap Preview to check.'}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              className={`${secondary} shrink-0`}
              onClick={() => {
                setShowPreview((v) => !v)
                window.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              {showPreview ? <Pencil className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showPreview ? 'Edit' : 'Preview'}
            </button>
            {pdfButton}
          </div>
        </div>
      )}
    </div>
  )
}

function Notice({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <p
      className={`flex gap-2.5 rounded-md px-3 py-2.5 ${
        strong ? 'bg-red-50 text-red-900' : 'bg-marker/35 text-slate-900'
      }`}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

function TemplatePicker({
  data,
  onPick,
}: {
  data: CoverPageData
  onPick: (id: TemplateId) => void
}) {
  return (
    <div role="group" aria-label="Design" className="-mx-4 flex gap-3 overflow-x-auto px-4 py-1.5 items-start sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-1">
      {TEMPLATES.map((t) => {
        const active = data.template === t.id
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(t.id)}
            className="press w-[92px] shrink-0 sm:w-auto cursor-pointer text-left"
          >
            <span
              className={`block outline-offset-2 ${
                active ? 'outline-3 outline-leaf' : 'outline-1 outline-forest/20 hover:outline-leaf'
              }`}
            >
              <CoverThumbnail data={{ ...data, template: t.id }} initialScale={0.116} />
            </span>
            <span className={`mt-2 block text-xs leading-tight ${active ? 'font-bold text-forest' : 'text-slate-700'}`}>
              {t.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default App
