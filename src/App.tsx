import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Download,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Printer,
  Share2,
} from 'lucide-react'
import { CoverPageForm } from './components/CoverPageForm'
import { CoverPagePreview } from './components/CoverPagePreview'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LandingPage } from './components/LandingPage'
import { SupportPage } from './components/SupportPage'
import { PageRoute, ROUTE_PATHS, SITE_URL } from './config/site'
import {
  CoverPageData,
  DEFAULT_COVER_DATA,
  DEFAULT_TYPOGRAPHY,
} from './types/coverPage'

const STORAGE_KEY = 'iubat-cover-page-v1'
const A4_WIDTH = 794
const A4_HEIGHT = 1123

function getRouteFromLocation(): PageRoute {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase()
  if (path === '/assignment-cover-page') return 'assignment'
  if (path === '/lab-report-cover-page') return 'lab'
  if (path === '/editor') return 'editor'
  if (path === '/support') return 'support'

  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  if (hash === 'assignment-cover-page') return 'assignment'
  if (hash === 'lab-report-cover-page') return 'lab'
  if (hash === 'editor') return 'editor'
  if (hash === 'support') return 'support'
  return 'home'
}

function loadSavedData(): CoverPageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COVER_DATA
    const parsed = JSON.parse(raw) as Partial<CoverPageData>
    return {
      ...DEFAULT_COVER_DATA,
      ...parsed,
      submittedTo: {
        ...DEFAULT_COVER_DATA.submittedTo,
        ...(parsed.submittedTo ?? {}),
      },
      submittedBy: {
        ...DEFAULT_COVER_DATA.submittedBy,
        ...(parsed.submittedBy ?? {}),
        single: {
          ...DEFAULT_COVER_DATA.submittedBy.single,
          ...(parsed.submittedBy?.single ?? {}),
        },
        group:
          parsed.submittedBy?.group && parsed.submittedBy.group.length > 0
            ? parsed.submittedBy.group
            : DEFAULT_COVER_DATA.submittedBy.group,
      },
      typography: {
        ...DEFAULT_TYPOGRAPHY,
        ...(parsed.typography ?? {}),
      },
    }
  } catch {
    return DEFAULT_COVER_DATA
  }
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getRouteFromLocation)
  const [data, setData] = useState<CoverPageData>(() => {
    const saved = loadSavedData()
    const initialRoute = getRouteFromLocation()
    if (initialRoute === 'assignment') return { ...saved, docType: 'assignment' }
    if (initialRoute === 'lab') return { ...saved, docType: 'lab' }
    return saved
  })
  const [exportingPng, setExportingPng] = useState(false)
  const [fullView, setFullView] = useState(false)
  const [sharedCopied, setSharedCopied] = useState(false)
  const [isOverflowing, setIsOverflowing] = useState(false)
  const [previewScale, setPreviewScale] = useState(0.65)

  const previewWrapperRef = useRef<HTMLDivElement | null>(null)
  const sheetRef = useRef<HTMLDivElement | null>(null)

  const navigate = (page: PageRoute) => {
    const nextPath = ROUTE_PATHS[page]
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    if (page === 'assignment') {
      setData((prev) => ({ ...prev, docType: 'assignment' }))
    } else if (page === 'lab') {
      setData((prev) => ({ ...prev, docType: 'lab' }))
    }
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Sync browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const next = getRouteFromLocation()
      if (next === 'assignment') {
        setData((prev) => ({ ...prev, docType: 'assignment' }))
      } else if (next === 'lab') {
        setData((prev) => ({ ...prev, docType: 'lab' }))
      }
      setCurrentPage(next)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('popstate', onPopState)
    window.addEventListener('hashchange', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('hashchange', onPopState)
    }
  }, [])

  // Dynamic per-page SEO title, meta description & canonical URL
  useEffect(() => {
    const metaByPage: Record<PageRoute, { title: string; description: string }> = {
      home: {
        title: 'IUBAT Cover Page Generator — Free Assignment & Lab Report Maker',
        description:
          'Free IUBAT cover page generator for International University of Business Agriculture and Technology students. Create print-ready A4 assignment and lab report cover pages.',
      },
      editor: {
        title: 'IUBAT Cover Page Editor — Assignment & Lab Report A4 Maker',
        description:
          'Customize your IUBAT Assignment or Lab Report cover page with live A4 preview, single or group table mode, and instant PDF/PNG export.',
      },
      assignment: {
        title: 'IUBAT Assignment Cover Page Generator — Free A4 PDF Maker',
        description:
          'Create an official-style IUBAT assignment cover page in seconds. Supports single and group student tables, course code, instructor details, and instant A4 PDF export.',
      },
      lab: {
        title: 'IUBAT Lab Report Cover Page Generator — Free A4 PDF Maker',
        description:
          'Generate a clean IUBAT lab report cover page with optional lab number, course details, group table, and instant A4 PDF/PNG download.',
      },
      support: {
        title: 'Support & Submit Templates — IUBAT Cover Page Generator',
        description:
          'Submit IUBAT cover page templates, suggest new styles, or support this free open-source student project.',
      },
    }
    const { title, description } = metaByPage[currentPage]
    document.title = title
    const descMeta = document.querySelector('meta[name="description"]')
    if (descMeta) {
      descMeta.setAttribute('content', description)
    }
    const canonical = document.querySelector('link[rel="canonical"]')
    if (canonical) {
      canonical.setAttribute('href', `${SITE_URL}${ROUTE_PATHS[currentPage]}`)
    }
  }, [currentPage])

  useEffect(() => {
    const pageMeta: Record<PageRoute, { title: string; description: string }> = {
      home: {
        title: 'Free IUBAT Cover Page Generator | Assignment & Lab Report',
        description: 'Use this free IUBAT cover page generator to create assignment and lab report cover pages. Customize a live A4 preview, then download a print-ready PDF or PNG.',
      },
      editor: {
        title: 'Create an IUBAT Assignment or Lab Report Cover Page',
        description: 'Customize your IUBAT assignment or lab report cover page with course, instructor, and student details. Preview the A4 page and print or download it as PNG.',
      },
      assignment: {
        title: 'IUBAT Assignment Cover Page Generator — Free A4 PDF Maker',
        description: 'Create an official-style IUBAT assignment cover page in seconds. Supports single and group student tables, course code, instructor details, and instant A4 PDF export.',
      },
      lab: {
        title: 'IUBAT Lab Report Cover Page Generator — Free A4 PDF Maker',
        description: 'Generate a clean IUBAT lab report cover page with optional lab number, course details, group table, and instant A4 PDF/PNG download.',
      },
      support: {
        title: 'IUBAT Cover Page Generator Help & Support',
        description: 'Get help using the IUBAT cover page generator, learn how to save a PDF, and find answers about browser storage and group cover pages.',
      },
    }
    const { title, description } = pageMeta[currentPage]
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description)
  }, [currentPage])

  // Persist locally in browser (no backend, no DB)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Ignore quota errors if a very large custom logo is uploaded
    }
  }, [data])

  const isEditorPage =
    currentPage === 'editor' ||
    currentPage === 'assignment' ||
    currentPage === 'lab'

  // Auto-scale the A4 sheet to fit the preview pane cleanly when on Editor
  useEffect(() => {
    if (!isEditorPage) return
    const el = previewWrapperRef.current
    if (!el) return

    const updateScale = () => {
      const availableWidth = Math.max(260, el.clientWidth - 32)
      const scale = Math.min(1, availableWidth / A4_WIDTH)
      setPreviewScale(scale)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isEditorPage, fullView])

  const handlePrintPdf = () => {
    window.print()
  }

  const handleShare = async () => {
    if (!sheetRef.current) return
    try {
      const dataUrl = await toPng(sheetRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        width: A4_WIDTH,
        height: A4_HEIGHT,
        backgroundColor: '#ffffff',
        style: { transform: 'none' },
      })

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })
      pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297)

      const safeCourse = (data.courseCode || 'IUBAT')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
      const safeType =
        data.docType === 'assignment'
          ? 'Assignment'
          : data.docType === 'lab'
            ? 'LabReport'
            : 'Report'
      const fileName = `${safeCourse}_${safeType}_CoverPage.pdf`
      const pdfBlob = pdf.output('blob')
      const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' })

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: 'IUBAT Cover Page',
          files: [pdfFile],
        })
        setSharedCopied(true)
        setTimeout(() => setSharedCopied(false), 2000)
        return
      }

      // Fallback: download the PDF directly if browser doesn't support file sharing
      pdf.save(fileName)
      setSharedCopied(true)
      setTimeout(() => setSharedCopied(false), 2000)
    } catch (err) {
      console.error('Share PDF failed:', err)
      alert('Could not share PDF. Please use "Save as PDF" instead.')
    }
  }

  const handleDownloadPng = async () => {
    if (!sheetRef.current) return
    setExportingPng(true)
    try {
      const dataUrl = await toPng(sheetRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        width: A4_WIDTH,
        height: A4_HEIGHT,
        backgroundColor: '#ffffff',
        style: {
          transform: 'none',
        },
      })
      const safeCourse = (data.courseCode || 'IUBAT')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
      const safeType =
        data.docType === 'assignment'
          ? 'Assignment'
          : data.docType === 'lab'
            ? 'LabReport'
            : 'Report'
      const link = document.createElement('a')
      link.download = `${safeCourse}_${safeType}_CoverPage.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error('PNG export failed:', err)
      alert('Could not export PNG. Please use "Save as PDF" instead.')
    } finally {
      setExportingPng(false)
    }
  }

  const handleResetAll = () => {
    setData(DEFAULT_COVER_DATA)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  const editorActions = (
    <>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
        title="Share link"
      >
        {sharedCopied ? (
          <Check className="w-3.5 h-3.5 text-emerald-600" />
        ) : (
          <Share2 className="w-3.5 h-3.5" />
        )}
        <span>{sharedCopied ? 'Copied!' : 'Share'}</span>
      </button>
      <button
        type="button"
        onClick={handleDownloadPng}
        disabled={exportingPng}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 transition-colors cursor-pointer"
      >
        <ImageIcon className="w-3.5 h-3.5" />
        <span>{exportingPng ? 'Exporting...' : 'PNG'}</span>
      </button>
      <button
        type="button"
        onClick={handlePrintPdf}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
        title="Print cover page"
      >
        <Printer className="w-3.5 h-3.5" />
        <span>Print</span>
      </button>
      <button
        type="button"
        onClick={handlePrintPdf}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Save as PDF</span>
      </button>
    </>
  )

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7f5]">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        editorActions={isEditorPage ? editorActions : undefined}
      />

      {currentPage === 'home' && (
        <LandingPage
          onSelectClassic={() => navigate('editor')}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'support' && <SupportPage onNavigate={navigate} />}

      {isEditorPage && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
          <div className="no-print mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Templates
            </button>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              Style: Classic IUBAT
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Form Editor (hidden in Full View mode; below preview on mobile) */}
            {!fullView && (
              <div className="no-print order-2 lg:order-1 lg:col-span-5 xl:col-span-5">
                <CoverPageForm
                  data={data}
                  onChange={setData}
                  onResetAll={handleResetAll}
                />
              </div>
            )}

            {/* Right: Live A4 Preview (first on mobile) */}
            <div
              className={
                fullView
                  ? 'order-1 lg:col-span-12 flex flex-col items-center'
                  : 'order-1 lg:order-2 lg:col-span-7 xl:col-span-7 lg:sticky lg:top-20'
              }
            >
              <div className="no-print w-full flex items-center justify-between mb-2.5 px-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Live A4 Preview (210mm × 297mm)
                </span>
                <button
                  type="button"
                  onClick={() => setFullView((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
                >
                  {fullView ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      Exit Full View
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      Full View
                    </>
                  )}
                </button>
              </div>

              {isOverflowing && (
                <div className="no-print w-full mb-3 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>
                    Content exceeds one A4 page! Please tweak the{' '}
                    <strong>Text Size</strong> or{' '}
                    <strong>Main Logo Size</strong> from the{' '}
                    <strong>Advanced</strong> section.
                  </span>
                </div>
              )}

              <div
                ref={previewWrapperRef}
                className="print-container w-full bg-slate-200/80 rounded-xl border border-slate-300/80 p-2 sm:p-4 flex justify-center overflow-hidden"
              >
                <div
                  style={{
                    width: `${A4_WIDTH * previewScale}px`,
                    height: `${A4_HEIGHT * previewScale}px`,
                  }}
                  className="a4-scale-wrapper relative shrink-0"
                >
                  <div
                    style={{
                      transform: `scale(${previewScale})`,
                      transformOrigin: 'top left',
                      width: `${A4_WIDTH}px`,
                      height: `${A4_HEIGHT}px`,
                    }}
                    className="a4-scale-wrapper shadow-xl ring-1 ring-slate-900/10"
                  >
                    <CoverPagePreview
                      data={data}
                      sheetRef={sheetRef}
                      onOverflowChange={setIsOverflowing}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      <Footer onNavigate={navigate} />
    </div>
  )
}

export default App
