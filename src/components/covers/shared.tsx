import React from 'react'
import {
  CoverPageData,
  TextStyleSetting,
  formatDisplayDate,
  getDocType,
} from '../../types/coverPage'
import { IubatLogo } from '../IubatLogo'

export interface CoverProps {
  data: CoverPageData
  frameRef: React.RefObject<HTMLDivElement | null>
}

export const textStyle = (t: TextStyleSetting): React.CSSProperties => ({
  fontSize: `${t.size}px`,
  fontWeight: t.bold ? 700 : 400,
})

export function headingText(data: CoverPageData): string {
  const base = getDocType(data.docType).label
  const number = data.docNumber.trim()
  const withNumber = data.showNumber && number ? `${base} - ${number}` : base
  return data.headingOn ? `${withNumber} On` : withNumber
}

export function UniversityHeader({
  data,
  align = 'center',
}: {
  data: CoverPageData
  align?: 'center' | 'left'
}) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      <IubatLogo
        className={align === 'center' ? 'w-auto mx-auto' : 'w-auto'}
        style={{ height: `${data.logoSize}px` }}
        customSrc={data.customLogoDataUrl}
      />
      <p
        className="mt-2 leading-snug tracking-tight"
        style={{ color: '#2B9926', ...textStyle(data.typography.universityTitle) }}
      >
        IUBAT-International University of Business Agriculture
        <br />
        and Technology
      </p>
    </div>
  )
}

export function Watermark({ data }: { data: CoverPageData }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      aria-hidden="true"
    >
      <IubatLogo
        className="w-[390px] h-[325px]"
        customSrc={data.customLogoDataUrl}
        opacity={0.13}
      />
    </div>
  )
}

export function StudentTable({
  data,
  width = '100%',
}: {
  data: CoverPageData
  width?: string
}) {
  const { showSl, group } = data.submittedBy
  const t = data.typography.submittedByDetails
  // Big groups get tighter rows so they still fit on one page.
  const cell = `border border-black px-3 text-center ${group.length > 7 ? 'py-0.5' : 'py-1.5'}`
  return (
    <table
      className="border-collapse border border-black"
      style={{ width, fontSize: `${t.size}px` }}
    >
      <thead>
        <tr style={{ backgroundColor: '#E5E7EB' }}>
          {showSl && <th className={cell} style={{ width: '16%' }}>SL</th>}
          <th className={cell}>Name</th>
          <th className={cell} style={{ width: '34%' }}>ID</th>
        </tr>
      </thead>
      <tbody style={{ fontWeight: t.bold ? 700 : 400 }}>
        {group.map((s) => (
          <tr key={s.uid}>
            {showSl && <td className={cell}>{s.sl}</td>}
            <td className={cell}>{s.name}</td>
            <td className={cell}>{s.id}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** "Label : value" line that disappears when the value is empty. */
export function Line({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null
  return (
    <p>
      <b>{label} : </b>
      <span>{value}</span>
    </p>
  )
}

/** Students as lines (single) or a table (group), then section and program. */
export function StudentBlock({ data }: { data: CoverPageData }) {
  const { mode, single, showSl } = data.submittedBy
  return (
    <div
      className="space-y-1.5 leading-snug"
      style={textStyle(data.typography.submittedByDetails)}
    >
      {mode === 'group' ? (
        <div className="pb-1.5">
          <StudentTable data={data} />
        </div>
      ) : (
        <>
          <Line label="Name" value={single.name} />
          <Line label="ID" value={single.id} />
        </>
      )}
      <Line label="Section" value={data.section} />
      <Line label="Program" value={data.program} />
      {mode === 'single' && showSl && <Line label="Serial No" value={single.sl} />}
    </div>
  )
}

export function teacherLines(data: CoverPageData): string[] {
  const t = data.submittedTo
  return [
    t.name,
    t.showDesignation ? t.designation : '',
    t.showDepartment ? t.department : '',
    t.university,
  ].filter((line) => line.trim())
}

export function TeacherBlock({ data }: { data: CoverPageData }) {
  return (
    <div
      className="space-y-1.5 leading-snug"
      style={textStyle(data.typography.submittedToDetails)}
    >
      {teacherLines(data).map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </div>
  )
}

/** Dates and semester as [label, value] rows, skipping anything unused. */
export function dateRows(data: CoverPageData): Array<[string, string]> {
  const rows: Array<[string, string]> = []
  if (data.semester.trim()) rows.push(['Semester', data.semester])
  if (data.showExperimentDate && data.experimentDate)
    rows.push([
      data.docType === 'lab' ? 'Date of Experiment' : 'Assigned Date',
      formatDisplayDate(data.experimentDate),
    ])
  if (data.submissionDate)
    rows.push(['Date of Submission', formatDisplayDate(data.submissionDate)])
  return rows
}
