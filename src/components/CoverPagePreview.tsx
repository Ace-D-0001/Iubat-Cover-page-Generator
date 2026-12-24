import React, { useEffect, useRef } from 'react'
import { CoverPageData, formatDisplayDate } from '../types/coverPage'
import { IubatLogo } from './IubatLogo'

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
  const { typography } = data
  const frameRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = frameRef.current
    if (!el || !onOverflowChange) return
    const check = () => {
      onOverflowChange(el.scrollHeight > el.clientHeight + 2)
    }
    check()
    const observer = new ResizeObserver(check)
    observer.observe(el)
    return () => observer.disconnect()
  }, [data, onOverflowChange])

  const baseDocLabel =
    data.docType === 'assignment'
      ? 'Assignment'
      : data.docType === 'lab'
        ? 'Lab Report'
        : 'Report'
  const headingText =
    data.showNumber && data.docNumber.trim()
      ? `${baseDocLabel} - ${data.docNumber.trim()}`
      : baseDocLabel

  const hasSection = data.section.trim().length > 0
  const hasProgram = data.program.trim().length > 0

  return (
    <div
      ref={sheetRef}
      className="a4-sheet cover-serif bg-white text-black relative select-text box-border"
      style={{
        width: '794px',
        height: '1123px',
        padding: '48px',
      }}
    >
      {/* Classic thin green A4 frame */}
      <div
        ref={frameRef}
        className="w-full h-full relative flex flex-col items-center text-center box-border overflow-hidden"
        style={{
          border: '1.5px solid #2E7D32',
          padding: '32px 44px 36px 44px',
        }}
      >
        {/* Centered faint IUBAT watermark */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-0"
          aria-hidden="true"
        >
          <IubatLogo
            className="w-[390px] h-[325px]"
            customSrc={data.customLogoDataUrl}
            opacity={0.13}
          />
        </div>

        {/* Foreground content */}
        <div className="relative z-10 w-full flex flex-col items-center">
          {/* 1. University Logo & Header */}
          <div className="mb-2">
            <IubatLogo
              className="w-auto mx-auto"
              style={{ height: `${data.logoSize}px` }}
              customSrc={data.customLogoDataUrl}
            />
          </div>

          <h1
            className="leading-snug tracking-tight"
            style={{
              color: '#2B9926',
              fontSize: `${typography.universityTitle.size}px`,
              fontWeight: typography.universityTitle.bold ? 700 : 400,
              maxWidth: '94%',
            }}
          >
            IUBAT-International University of Business Agriculture
            <br />
            and Technology
          </h1>

          {/* 2. Document Type & Topic */}
          <div className="mt-8 w-full flex flex-col items-center">
            <h2
              className="leading-tight"
              style={{
                fontSize: `${typography.docTypeHeading.size}px`,
                fontWeight: typography.docTypeHeading.bold ? 700 : 400,
              }}
            >
              {headingText}
            </h2>

            {data.topic.trim() && (
              <p
                className="mt-2.5 leading-snug whitespace-pre-line"
                style={{
                  fontSize: `${typography.topic.size}px`,
                  fontWeight: typography.topic.bold ? 700 : 400,
                  maxWidth: '90%',
                }}
              >
                {data.topic}
              </p>
            )}
          </div>

          {/* 3. Course Code & Course Name */}
          <div
            className="mt-6 space-y-2 leading-snug"
            style={{
              fontSize: `${typography.courseInfo.size}px`,
              fontWeight: typography.courseInfo.bold ? 700 : 400,
            }}
          >
            {data.courseCode.trim() && (
              <p>
                <span>Course Code : </span>
                <span>{data.courseCode}</span>
              </p>
            )}
            {data.courseName.trim() && (
              <p>
                <span>Course Name : </span>
                <span>{data.courseName}</span>
              </p>
            )}
          </div>

          {/* 4. Submitted To */}
          <div className="mt-10 w-full flex flex-col items-center">
            <h3
              className="underline underline-offset-4 decoration-[1.5px] mb-3"
              style={{
                fontSize: `${typography.sectionHeading.size}px`,
                fontWeight: typography.sectionHeading.bold ? 700 : 400,
              }}
            >
              Submitted To
            </h3>

            <div
              className="space-y-1 leading-snug"
              style={{
                fontSize: `${typography.submittedToDetails.size}px`,
                fontWeight: typography.submittedToDetails.bold ? 700 : 400,
              }}
            >
              {data.submittedTo.name.trim() && <p>{data.submittedTo.name}</p>}
              {data.submittedTo.showDesignation &&
                data.submittedTo.designation.trim() && (
                  <p>{data.submittedTo.designation}</p>
                )}
              {data.submittedTo.showDepartment &&
                data.submittedTo.department.trim() && (
                  <p>{data.submittedTo.department}</p>
                )}
              {data.submittedTo.university.trim() && (
                <p>{data.submittedTo.university}</p>
              )}
            </div>
          </div>

          {/* 5. Submitted By */}
          <div className="mt-10 w-full flex flex-col items-center">
            <h3
              className="underline underline-offset-4 decoration-[1.5px] mb-3.5"
              style={{
                fontSize: `${typography.sectionHeading.size}px`,
                fontWeight: typography.sectionHeading.bold ? 700 : 400,
              }}
            >
              Submitted By
            </h3>

            {data.submittedBy.mode === 'single' ? (
              <div
                className="space-y-1.5 leading-snug"
                style={{
                  fontSize: `${typography.submittedByDetails.size}px`,
                  fontWeight: typography.submittedByDetails.bold ? 700 : 400,
                }}
              >
                {data.submittedBy.showSl && data.submittedBy.single.sl.trim() && (
                  <p>
                    <span className="font-bold">SL No: </span>
                    <span>{data.submittedBy.single.sl}</span>
                  </p>
                )}
                {data.submittedBy.single.name.trim() && (
                  <p>
                    <span className="font-bold">Name: </span>
                    <span>{data.submittedBy.single.name}</span>
                  </p>
                )}
                {data.submittedBy.single.id.trim() && (
                  <p>
                    <span className="font-bold">ID: </span>
                    <span>{data.submittedBy.single.id}</span>
                  </p>
                )}
              </div>
            ) : (
              <table
                className="border-collapse border border-black mx-auto"
                style={{
                  width: data.submittedBy.showSl ? '82%' : '76%',
                  fontSize: `${typography.submittedByDetails.size}px`,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#E5E7EB' }}>
                    {data.submittedBy.showSl && (
                      <th
                        className="border border-black py-1.5 px-3 text-center font-bold"
                        style={{ width: '16%' }}
                      >
                        SL
                      </th>
                    )}
                    <th className="border border-black py-1.5 px-4 text-center font-bold">
                      Name
                    </th>
                    <th
                      className="border border-black py-1.5 px-4 text-center font-bold"
                      style={{ width: '32%' }}
                    >
                      ID
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.submittedBy.group.map((student) => (
                    <tr
                      key={student.uid}
                      style={{
                        fontWeight: typography.submittedByDetails.bold
                          ? 700
                          : 400,
                      }}
                    >
                      {data.submittedBy.showSl && (
                        <td className="border border-black py-1.5 px-3 text-center">
                          {student.sl}
                        </td>
                      )}
                      <td className="border border-black py-1.5 px-4 text-center">
                        {student.name}
                      </td>
                      <td className="border border-black py-1.5 px-4 text-center">
                        {student.id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* 6. Section & Program */}
          {(hasSection || hasProgram) && (
            <div
              className="mt-5 leading-snug"
              style={{
                fontSize: `${typography.programSection.size}px`,
                fontWeight: typography.programSection.bold ? 700 : 400,
              }}
            >
              {hasSection && <span>Section: {data.section}</span>}
              {hasSection && hasProgram && <span className="mx-2">|</span>}
              {hasProgram && <span>Program: {data.program}</span>}
            </div>
          )}

          {/* 7. Date of Submission */}
          {data.submissionDate && (
            <div
              className="mt-5 leading-snug"
              style={{
                fontSize: `${typography.submissionDate.size}px`,
                fontWeight: typography.submissionDate.bold ? 700 : 400,
              }}
            >
              Date of Submission: {formatDisplayDate(data.submissionDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
