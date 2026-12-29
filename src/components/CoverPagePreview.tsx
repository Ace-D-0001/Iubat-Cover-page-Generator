import React, { memo, useEffect, useRef, useState } from 'react'
import { CoverPageData, TemplateId } from '../types/coverPage'
import { ClassicCover } from './covers/ClassicCover'
import {
  BandCover,
  DetailsCover,
  DoubleCover,
  FormalCover,
  IndexCover,
  LabTableCover,
  LeftCover,
} from './covers/OtherCovers'
import { CoverProps } from './covers/shared'

export const A4_WIDTH = 794
export const A4_HEIGHT = 1123

const COVERS: Record<TemplateId, React.FC<CoverProps>> = {
  classic: ClassicCover,
  left: LeftCover,
  labtable: LabTableCover,
  double: DoubleCover,
  details: DetailsCover,
  band: BandCover,
  formal: FormalCover,
}

interface CoverPagePreviewProps {
  data: CoverPageData
  sheetRef?: React.RefObject<HTMLDivElement | null>
  onOverflowChange?: (isOverflowing: boolean) => void
}

export const CoverPagePreview: React.FC<CoverPagePreviewProps> = ({
  data,
  sheetRef,
  onOverflowChange,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!onOverflowChange) return
    let active = true
    const check = () => {
      const el = frameRef.current
      if (active && el)
        onOverflowChange(
          el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2,
        )
    }
    check()
    document.fonts?.ready.then(check)
    return () => {
      active = false
    }
  }, [data, onOverflowChange])

  const Cover =
    data.docType === 'index' ? IndexCover : (COVERS[data.template] ?? ClassicCover)

  return (
    <div
      ref={sheetRef}
      className="a4-sheet cover-serif bg-white text-black relative select-text box-border"
      style={{ width: A4_WIDTH, height: A4_HEIGHT }}
    >
      <Cover data={data} frameRef={frameRef} />
    </div>
  )
}

/** A decorative cover that scales itself to whatever width it is given. */
export const CoverThumbnail = memo(function CoverThumbnail({
  data,
  initialScale = 0.3,
}: {
  data: CoverPageData
  initialScale?: number
}) {
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(initialScale)

  useEffect(() => {
    const el = boxRef.current
    if (!el) return
    const update = () => setScale(el.clientWidth / A4_WIDTH)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="relative w-full aspect-[794/1123] overflow-hidden bg-white pointer-events-none select-none"
    >
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: A4_WIDTH, height: A4_HEIGHT, transform: `scale(${scale})` }}
      >
        <CoverPagePreview data={data} />
      </div>
    </div>
  )
})
