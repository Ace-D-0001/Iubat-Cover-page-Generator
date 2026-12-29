import { getDocType } from '../../types/coverPage'
import { IubatLogo } from '../IubatLogo'
import {
  CoverProps,
  Line,
  StudentBlock,
  StudentTable,
  TeacherBlock,
  UniversityHeader,
  Watermark,
  dateRows,
  headingText,
  teacherLines,
  textStyle,
} from './shared'

const frame = 'relative w-full h-full overflow-hidden box-border'

/** Black frame with everything set down the left side. */
export function LeftCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  return (
    <div className="w-full h-full" style={{ padding: 48 }}>
      <div
        ref={frameRef}
        className={frame}
        style={{ border: '1.5px solid #111', padding: '32px 44px' }}
      >
        <Watermark data={data} />
        <div className="relative">
          <UniversityHeader data={data} />
          <div className="mt-9 text-center">
            <p style={textStyle(t.docTypeHeading)}>{headingText(data)}</p>
            <p className="mt-2 leading-snug whitespace-pre-line" style={textStyle(t.topic)}>
              {data.topic}
            </p>
          </div>
          <div className="mt-10 space-y-2.5" style={{ fontSize: t.courseInfo.size }}>
            <Line label="Course Code" value={data.courseCode} />
            <Line label="Course Name" value={data.courseName} />
          </div>
          <p className="mt-10 mb-3" style={textStyle(t.sectionHeading)}>Submitted To :</p>
          <div className="pl-8"><TeacherBlock data={data} /></div>
          <p className="mt-10 mb-3" style={textStyle(t.sectionHeading)}>Submitted By :</p>
          <div className="pl-8"><StudentBlock data={data} /></div>
          <div className="mt-8 space-y-2" style={{ fontSize: t.submissionDate.size }}>
            {dateRows(data).map(([label, value]) => (
              <Line key={label} label={label} value={value} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Lab sheet: experiment box, two-column details, signature and remarks. */
export function LabTableCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  const type = getDocType(data.docType)
  const cell = 'border border-black align-top p-3.5'
  return (
    <div
      ref={frameRef}
      className={frame}
      style={{ padding: '56px 60px' }}
    >
      <Watermark data={data} />
      <div className="relative">
        <UniversityHeader data={data} />
        <div className="mt-5 pt-5 border-t border-neutral-500 text-center leading-relaxed">
          {data.submittedTo.showDepartment && (
            <p style={textStyle(t.courseInfo)}>{data.submittedTo.department}</p>
          )}
          <p style={{ fontSize: t.courseInfo.size }}>
            {[data.courseCode, data.courseName].filter((s) => s.trim()).join(' : ')}
          </p>
          <p className="mt-6 uppercase" style={textStyle(t.docTypeHeading)}>
            {type.label}
          </p>
        </div>

        <table className="mt-6 w-full border-collapse border-2 border-black">
          <tbody>
            <tr>
              {data.showNumber && (
                <td className={`${cell} text-center`} style={{ width: '18%' }}>
                  <p className="text-[13px]">{type.numberLabel} No</p>
                  <p className="mt-2" style={textStyle(t.topic)}>{data.docNumber}</p>
                </td>
              )}
              <td className={`${cell} text-center`}>
                <p className="text-[13px]">{type.topicLabel}</p>
                <p className="mt-2 leading-snug whitespace-pre-line" style={textStyle(t.topic)}>
                  {data.topic}
                </p>
              </td>
            </tr>
          </tbody>
        </table>

        <table className="mt-12 w-full border-collapse border border-black">
          <tbody>
            <tr>
              <td className={cell} style={{ width: '54%' }}>
                <p className="mb-3" style={{ ...textStyle(t.sectionHeading), fontSize: t.sectionHeading.size - 3 }}>
                  Submitted By
                </p>
                <StudentBlock data={data} />
              </td>
              <td className={cell}>
                <p className="mb-3" style={{ ...textStyle(t.sectionHeading), fontSize: t.sectionHeading.size - 3 }}>
                  Submitted To
                </p>
                <TeacherBlock data={data} />
              </td>
            </tr>
            <tr>
              <td className={cell} style={{ height: 120 }}>
                <div className="space-y-3" style={{ fontSize: t.submissionDate.size }}>
                  {dateRows(data).map(([label, value]) => (
                    <Line key={label} label={label} value={value} />
                  ))}
                </div>
              </td>
              <td className={cell}>
                {data.showSignature && (
                  <p className="font-bold" style={{ fontSize: t.submissionDate.size }}>
                    Signature and remarks
                  </p>
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Double rule frame with the two parties side by side. */
export function DoubleCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  return (
    <div className="w-full h-full" style={{ padding: 40 }}>
      <div
        ref={frameRef}
        className={`${frame} flex flex-col`}
        style={{ border: '6px double #1B5E20', padding: '44px 40px 36px' }}
      >
        <Watermark data={data} />
        <div className="relative flex-1 flex flex-col">
          <UniversityHeader data={data} />
          <div className="my-auto py-8 text-center">
            <p style={textStyle(t.docTypeHeading)}>{headingText(data)}</p>
            <div className="mt-4 border-y border-[#1B5E20] py-5 px-4">
              <p className="leading-snug whitespace-pre-line" style={{ ...textStyle(t.topic), fontSize: t.topic.size + 4 }}>
                {data.topic}
              </p>
            </div>
            <div className="mt-6 space-y-2" style={{ fontSize: t.courseInfo.size }}>
              <Line label="Course Code" value={data.courseCode} />
              <Line label="Course Name" value={data.courseName} />
            </div>
          </div>
          <div className="grid grid-cols-2">
            <div className="pr-6 border-r border-[#1B5E20]">
              <p className="mb-3" style={textStyle(t.sectionHeading)}>Submitted To</p>
              <TeacherBlock data={data} />
            </div>
            <div className="pl-6">
              <p className="mb-3" style={textStyle(t.sectionHeading)}>Submitted By</p>
              <StudentBlock data={data} />
            </div>
          </div>
          <div className="mt-14 text-center space-y-1.5" style={{ fontSize: t.submissionDate.size }}>
            {dateRows(data).map(([label, value]) => (
              <Line key={label} label={label} value={value} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** One ruled table that holds every detail. */
export function DetailsCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  const type = getDocType(data.docType)
  const { mode, single, showSl } = data.submittedBy
  const rowPad = mode === 'group' ? 6 : 12
  const rows: Array<[string, string]> = [
    ['Course Code', data.courseCode],
    ['Course Name', data.courseName],
    ...(data.showNumber
      ? ([[`${type.numberLabel} No`, data.docNumber]] as Array<[string, string]>)
      : []),
    [type.topicLabel, data.topic],
    ['Submitted To', teacherLines(data).join('\n')],
    ...(mode === 'single'
      ? ([
          ['Student Name', single.name],
          ['Student ID', single.id],
          ['Serial No', showSl ? single.sl : ''],
        ] as Array<[string, string]>)
      : []),
    ['Section', data.section],
    ['Program', data.program],
    ...dateRows(data),
  ]
  return (
    <div ref={frameRef} className={frame} style={{ padding: mode === 'group' ? '42px 64px' : '60px 64px' }}>
      <Watermark data={data} />
      <div className="relative">
        <UniversityHeader data={data} />
        <p
          className={`${mode === 'group' ? 'mt-6' : 'mt-10'} py-2.5 text-center text-white`}
          style={{ backgroundColor: '#1B5E20', ...textStyle(t.docTypeHeading) }}
        >
          {type.label}
        </p>
        <table className="w-full border-collapse" style={{ fontSize: t.courseInfo.size }}>
          <tbody>
            {rows
              .filter(([, value]) => value.trim())
              .map(([label, value]) => (
                <tr key={label}>
                  <th className="border border-neutral-500 px-4 text-left align-top font-bold" style={{ width: '32%', paddingBlock: rowPad }}>
                    {label}
                  </th>
                  <td className="border border-neutral-500 px-4 whitespace-pre-line leading-relaxed" style={{ paddingBlock: rowPad }}>
                    {value}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {mode === 'group' && (
          <div className="mt-5">
            <p className="mb-2" style={textStyle(t.sectionHeading)}>Submitted By</p>
            <StudentTable data={data} />
          </div>
        )}
      </div>
    </div>
  )
}

/** Sans-serif layout with a band in the three logo colours. */
export function BandCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  return (
    <div className="w-full h-full flex" style={{ fontFamily: "'Inter Variable', Arial, sans-serif" }}>
      <div className="shrink-0 h-full" style={{ width: 34, background: '#0B6B2A' }} />
      <div className="shrink-0 h-full" style={{ width: 7, background: '#F2D21B' }} />
      <div className="shrink-0 h-full" style={{ width: 7, background: '#D3202A' }} />
      <div
        ref={frameRef}
        className="relative flex-1 min-w-0 h-full overflow-hidden flex flex-col"
        style={{ padding: '58px 60px 54px 56px' }}
      >
        <div className="flex items-center gap-5">
          <IubatLogo
            className="w-auto shrink-0"
            style={{ height: data.logoSize * 0.85 }}
            customSrc={data.customLogoDataUrl}
          />
          <p
            className="leading-snug"
            style={{ ...textStyle(t.universityTitle), fontSize: t.universityTitle.size - 3, color: '#0B6B2A' }}
          >
            International University of Business Agriculture and Technology
          </p>
        </div>

        <div className="my-auto py-10">
          <p style={{ ...textStyle(t.docTypeHeading), color: '#0B6B2A' }}>{headingText(data)}</p>
          <p
            className="mt-3 leading-tight whitespace-pre-line"
            style={{ ...textStyle(t.topic), fontSize: t.topic.size * 2.1, letterSpacing: '-0.02em' }}
          >
            {data.topic}
          </p>
          <p className="mt-6 leading-relaxed" style={{ fontSize: t.courseInfo.size + 1 }}>
            <b>{data.courseCode}</b>
            {data.courseCode.trim() && data.courseName.trim() && <br />}
            {data.courseName}
          </p>
        </div>

        <div className={data.submittedBy.mode === 'group' ? 'space-y-9' : 'grid grid-cols-2 gap-10'}>
          <div>
            <p className="mb-3 pb-2 border-b-2 border-[#0B6B2A]" style={{ ...textStyle(t.sectionHeading), fontSize: t.sectionHeading.size - 4 }}>
              Submitted to
            </p>
            <TeacherBlock data={data} />
          </div>
          <div>
            <p className="mb-3 pb-2 border-b-2 border-[#0B6B2A]" style={{ ...textStyle(t.sectionHeading), fontSize: t.sectionHeading.size - 4 }}>
              Submitted by
            </p>
            <StudentBlock data={data} />
          </div>
        </div>
        <div className="mt-10 space-y-1.5" style={{ fontSize: t.submissionDate.size }}>
          {dateRows(data).map(([label, value]) => (
            <Line key={label} label={label} value={value} />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Title page for longer work: project, term paper and practicum reports. */
export function FormalCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  const label = getDocType(data.docType).label
  const article = /^[aeiou]/i.test(label) ? 'An' : 'A'
  return (
    <div
      ref={frameRef}
      className={`${frame} flex flex-col text-center`}
      style={{ padding: '72px 84px 64px' }}
    >
      <p className="leading-snug whitespace-pre-line" style={{ ...textStyle(t.topic), fontSize: t.topic.size + 8 }}>
        {data.topic}
      </p>
      <div className="mt-8" style={{ fontSize: t.courseInfo.size + 1 }}>
        <p style={{ ...textStyle(t.docTypeHeading), fontSize: t.docTypeHeading.size - 4 }}>
          {article} {label}
        </p>
        {data.courseCode.trim() && (
          <p className="mt-3">
            for {data.courseCode}
            {data.courseName.trim() && `, ${data.courseName}`}
          </p>
        )}
      </div>

      <div className="my-auto py-6 flex flex-col items-center gap-9">
        <div>
          <p className="mb-2.5 italic" style={{ fontSize: t.sectionHeading.size - 3 }}>Submitted by</p>
          {data.submittedBy.mode === 'group' ? (
            <div className="w-[480px]"><StudentTable data={data} /></div>
          ) : (
            <div className="leading-relaxed" style={{ fontSize: t.submittedByDetails.size + 1 }}>
              <p className="font-bold">{data.submittedBy.single.name}</p>
              <p>ID: {data.submittedBy.single.id}</p>
            </div>
          )}
          <p className="mt-2" style={{ fontSize: t.programSection.size }}>
            {[
              data.program.trim() && `Program: ${data.program}`,
              data.section.trim() && `Section: ${data.section}`,
            ].filter(Boolean).join(', ')}
          </p>
        </div>
        <div>
          <p className="mb-2.5 italic" style={{ fontSize: t.sectionHeading.size - 3 }}>Submitted to</p>
          <TeacherBlock data={data} />
        </div>
      </div>

      <UniversityHeader data={data} />
      <div className="mt-8 space-y-1.5" style={{ fontSize: t.submissionDate.size }}>
        {dateRows(data).map(([rowLabel, value]) => (
          <Line key={rowLabel} label={rowLabel} value={value} />
        ))}
      </div>
    </div>
  )
}

/** Lab index: a table of experiments with blank rows to fill in by hand. */
export function IndexCover({ data, frameRef }: CoverProps) {
  const t = data.typography
  const { mode, single, group } = data.submittedBy
  const cell = 'border border-black px-2.5'
  const rows = [
    ...data.indexEntries.map((e) => ({ ...e })),
    ...Array.from({ length: data.indexBlankRows }, (_, i) => ({
      uid: `blank-${i}`, title: '', date: '', page: '',
    })),
  ]
  return (
    <div ref={frameRef} className={frame} style={{ padding: '46px 52px' }}>
      <UniversityHeader data={data} />
      <p className="mt-5 text-center" style={textStyle(t.docTypeHeading)}>Index</p>
      <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1.5" style={{ fontSize: t.courseInfo.size }}>
        <Line label="Course Code" value={data.courseCode} />
        <Line label="Course Name" value={data.courseName} />
        <Line label="Name" value={mode === 'single' ? single.name : group.map((s) => s.name).filter(Boolean).join(', ')} />
        <Line label="ID" value={mode === 'single' ? single.id : group.map((s) => s.id).filter(Boolean).join(', ')} />
        <Line label="Section" value={data.section} />
        <Line label="Program" value={data.program} />
      </div>
      <table className="mt-5 w-full border-collapse" style={{ fontSize: t.submittedByDetails.size }}>
        <thead>
          <tr style={{ backgroundColor: '#E5E7EB', height: 36 }}>
            <th className={cell} style={{ width: '8%' }}>No</th>
            <th className={cell}>Name of the experiment</th>
            <th className={cell} style={{ width: '16%' }}>Date</th>
            <th className={cell} style={{ width: '9%' }}>Page</th>
            {data.showSignature && <th className={cell} style={{ width: '16%' }}>Signature</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((e, i) => (
            <tr key={e.uid} style={{ height: 44 }}>
              <td className={`${cell} text-center`}>{String(i + 1).padStart(2, '0')}</td>
              <td className={cell}>{e.title}</td>
              <td className={`${cell} text-center`}>{e.date}</td>
              <td className={`${cell} text-center`}>{e.page}</td>
              {data.showSignature && <td className={cell} />}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
