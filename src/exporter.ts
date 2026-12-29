import { A4_HEIGHT, A4_WIDTH } from './components/CoverPagePreview'

export async function sheetToPng(sheet: HTMLElement): Promise<string> {
  const { toPng } = await import('html-to-image')
  await document.fonts.ready
  const options = {
    pixelRatio: 3,
    width: A4_WIDTH,
    height: A4_HEIGHT,
    backgroundColor: '#ffffff',
    style: { transform: 'none' },
  }
  // Safari can leave images out of the first render, so warm it up once.
  if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) await toPng(sheet, options)
  return toPng(sheet, options)
}

export async function sheetsToPdf(sheets: HTMLElement[], title: string) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  pdf.setProperties({ title })
  for (const [i, sheet] of sheets.entries()) {
    if (i) pdf.addPage('a4', 'portrait')
    pdf.addImage(await sheetToPng(sheet), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
  }
  return pdf
}

export function saveFile(href: string, name: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = name
  link.click()
}
