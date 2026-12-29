import { IubatLogo } from '../IubatLogo'
import { CoverProps, dateRows, headingText as getHeading } from './shared'

/** The original IUBAT cover layout. */
export function ClassicCover({ data, frameRef }: CoverProps) {
  const { typography } = data
  // Big groups get tighter rows and gaps so they still fit on one page.
  const tight = data.submittedBy.mode === 'group' && data.submittedBy.group.length > 7
  const headingText = getHeading(data)
  const hasSection = data.section.trim().length > 0
  const hasProgram = data.program.trim().length > 0

  return (
    <div className="w-full h-full" style={{ padding: '48px' }}>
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

          <p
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
          </p>

          {/* 2. Document Type & Topic */}
          <div className="mt-8 w-full flex flex-col items-center">
            <p
              className="leading-tight"
              style={{
                fontSize: `${typography.docTypeHeading.size}px`,
                fontWeight: typography.docTypeHeading.bold ? 700 : 400,
              }}
            >
              {headingText}
            </p>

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
          <div className={`${tight ? 'mt-5' : 'mt-10'} w-full flex flex-col items-center`}>
            <p
              className="underline underline-offset-4 decoration-[1.5px] mb-3"
              style={{
                fontSize: `${typography.sectionHeading.size}px`,
                fontWeight: typography.sectionHeading.bold ? 700 : 400,
              }}
            >
              Submitted To
            </p>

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
          <div className={`${tight ? 'mt-5' : 'mt-10'} w-full flex flex-col items-center`}>
            <p
              className="underline underline-offset-4 decoration-[1.5px] mb-3.5"
              style={{
                fontSize: `${typography.sectionHeading.size}px`,
                fontWeight: typography.sectionHeading.bold ? 700 : 400,
              }}
            >
              Submitted By
            </p>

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
                        className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-3 text-center font-bold`}
                        style={{ width: '16%' }}
                      >
                        SL
                      </th>
                    )}
                    <th className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-4 text-center font-bold`}>
                      Name
                    </th>
                    <th
                      className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-4 text-center font-bold`}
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
                        <td className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-3 text-center`}>
                          {student.sl}
                        </td>
                      )}
                      <td className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-4 text-center`}>
                        {student.name}
                      </td>
                      <td className={`border border-black ${tight ? 'py-0.5' : 'py-1.5'} px-4 text-center`}>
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

          {/* 7. Dates (semester and experiment date only when used) */}
          <div
            className="mt-5 space-y-1.5 leading-snug"
            style={{
              fontSize: `${typography.submissionDate.size}px`,
              fontWeight: typography.submissionDate.bold ? 700 : 400,
            }}
          >
            {dateRows(data).map(([label, value]) => (
              <p key={label}>
                {label}: {value}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
