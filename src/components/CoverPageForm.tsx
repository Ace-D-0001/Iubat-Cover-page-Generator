import React, { useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react'
import {
  CoverPageData,
  DEFAULT_TYPOGRAPHY,
  DESIGNATION_PRESETS,
  IUBAT_DEPARTMENTS,
  IUBAT_PROGRAMS,
  TypographySettings,
} from '../types/coverPage'

interface CoverPageFormProps {
  data: CoverPageData
  onChange: (next: CoverPageData) => void
  onResetAll: () => void
}

const TYPOGRAPHY_LABELS: Array<{
  key: keyof TypographySettings
  label: string
  min: number
  max: number
}> = [
  { key: 'universityTitle', label: 'University Name', min: 14, max: 30 },
  { key: 'docTypeHeading', label: 'Assignment / Lab Heading', min: 14, max: 32 },
  { key: 'topic', label: 'Topic Title', min: 12, max: 26 },
  { key: 'courseInfo', label: 'Course Code & Name', min: 12, max: 22 },
  { key: 'sectionHeading', label: 'Submitted To / By Headings', min: 14, max: 28 },
  { key: 'submittedToDetails', label: 'Submitted To Details', min: 11, max: 22 },
  { key: 'submittedByDetails', label: 'Submitted By Details / Table', min: 11, max: 22 },
  { key: 'programSection', label: 'Section & Program', min: 11, max: 22 },
  { key: 'submissionDate', label: 'Date of Submission', min: 11, max: 22 },
]

export const CoverPageForm: React.FC<CoverPageFormProps> = ({
  data,
  onChange,
  onResetAll,
}) => {
  const [advancedOpen, setAdvancedOpen] = useState(false)

  const updateField = <K extends keyof CoverPageData>(
    key: K,
    value: CoverPageData[K],
  ) => {
    onChange({ ...data, [key]: value })
  }

  const updateSubmittedTo = <K extends keyof CoverPageData['submittedTo']>(
    key: K,
    value: CoverPageData['submittedTo'][K],
  ) => {
    onChange({
      ...data,
      submittedTo: { ...data.submittedTo, [key]: value },
    })
  }

  const updateSubmittedBy = <K extends keyof CoverPageData['submittedBy']>(
    key: K,
    value: CoverPageData['submittedBy'][K],
  ) => {
    onChange({
      ...data,
      submittedBy: { ...data.submittedBy, [key]: value },
    })
  }

  const updateSingleStudent = (
    field: 'sl' | 'name' | 'id',
    value: string,
  ) => {
    updateSubmittedBy('single', {
      ...data.submittedBy.single,
      [field]: value,
    })
  }

  const updateGroupStudent = (
    uid: string,
    field: 'sl' | 'name' | 'id',
    value: string,
  ) => {
    updateSubmittedBy(
      'group',
      data.submittedBy.group.map((s) =>
        s.uid === uid ? { ...s, [field]: value } : s,
      ),
    )
  }

  const addGroupMember = () => {
    const nextIdx = data.submittedBy.group.length + 1
    updateSubmittedBy('group', [
      ...data.submittedBy.group,
      {
        uid: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sl: String(nextIdx).padStart(2, '0'),
        name: '',
        id: '',
      },
    ])
  }

  const removeGroupMember = (uid: string) => {
    if (data.submittedBy.group.length <= 1) return
    updateSubmittedBy(
      'group',
      data.submittedBy.group.filter((s) => s.uid !== uid),
    )
  }

  const updateTypography = (
    key: keyof TypographySettings,
    patch: Partial<{ size: number; bold: boolean }>,
  ) => {
    onChange({
      ...data,
      typography: {
        ...data.typography,
        [key]: { ...data.typography[key], ...patch },
      },
    })
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('customLogoDataUrl', reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const studentReady = data.submittedBy.mode === 'single'
    ? Boolean(data.submittedBy.single.name.trim() && data.submittedBy.single.name !== 'Student Name' && data.submittedBy.single.id.trim() && data.submittedBy.single.id !== '23303001')
    : data.submittedBy.group.some((student) => student.name.trim() && student.id.trim())
  const checklist = [
    { label: 'Choose an assignment or lab report topic', done: Boolean(data.topic.trim() && data.topic !== 'Enter Your Assignment or Lab Report Topic Here') },
    { label: 'Add your course details', done: Boolean(data.courseCode.trim() && data.courseName.trim() && (data.courseCode !== 'CSE 101' || data.courseName !== 'Introduction to Computer Science')) },
    { label: 'Add your instructor details', done: Boolean(data.submittedTo.name.trim() && data.submittedTo.name !== 'Faculty Name') },
    { label: 'Add student name and ID', done: studentReady },
  ]
  const completedCount = checklist.filter((item) => item.done).length

  return (
    <div className="form-editor space-y-5">
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 sm:p-5 shadow-[0_8px_24px_-20px_rgba(15,60,40,.5)]" aria-label="Cover page checklist">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Make it yours</p>
            <p className="mt-0.5 text-xs text-slate-500">A quick check before you export</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">{completedCount} / {checklist.length}</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Personalization progress" aria-valuemin={0} aria-valuemax={checklist.length} aria-valuenow={completedCount}>
          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${(completedCount / checklist.length) * 100}%` }} />
        </div>
        <ul className="mt-3 grid grid-cols-1 min-[430px]:grid-cols-2 gap-x-3 gap-y-2">
          {checklist.map((item) => <li key={item.label} className={`flex items-center gap-2 text-xs ${item.done ? 'text-emerald-800' : 'text-slate-500'}`}><span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${item.done ? 'bg-emerald-100' : 'border border-slate-300'}`}>{item.done && <Check className="h-3 w-3" />}</span>{item.label}</li>)}
        </ul>
      </section>
      {/* Section 1: Document Type & Number */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_12px_-8px_rgba(15,23,42,.25)] space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
            1. Document Details
          </h2>
          <button
            type="button"
            onClick={onResetAll}
            className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1 transition-colors cursor-pointer"
            title="Reset all fields to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All
          </button>
        </div>

        {/* Assignment vs Lab toggle */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">
            Cover Page Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updateField('docType', 'assignment')}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                data.docType === 'assignment'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Assignment
            </button>
            <button
              type="button"
              onClick={() => updateField('docType', 'lab')}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                data.docType === 'lab'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Lab Report
            </button>
          </div>
        </div>

        {/* Optional Assignment/Lab Number */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.showNumber}
              onChange={(e) => updateField('showNumber', e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600"
            />
            <span>
              Include {data.docType === 'assignment' ? 'Assignment' : 'Lab'}{' '}
              Number
            </span>
          </label>
          {data.showNumber && (
            <input
              type="text"
              value={data.docNumber}
              onChange={(e) => updateField('docNumber', e.target.value)}
              placeholder="e.g. 01"
              className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          )}
        </div>

        {/* Topic */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Topic / Title
          </label>
          <textarea
            rows={2}
            value={data.topic}
            onChange={(e) => updateField('topic', e.target.value)}
            placeholder="Write the assignment or lab report topic..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none resize-y"
          />
        </div>

        {/* Course Code & Name */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Course Code
            </label>
            <input
              type="text"
              value={data.courseCode}
              onChange={(e) => updateField('courseCode', e.target.value)}
              placeholder="e.g. CSE 4357"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Course Name
            </label>
            <input
              type="text"
              value={data.courseName}
              onChange={(e) => updateField('courseName', e.target.value)}
              placeholder="e.g. Principles and Techniques of Data Science"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Submitted To */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_12px_-8px_rgba(15,23,42,.25)] space-y-3.5">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
          2. Submitted To
        </h2>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Teacher / Instructor Name
          </label>
          <input
            type="text"
            value={data.submittedTo.name}
            onChange={(e) => updateSubmittedTo('name', e.target.value)}
            placeholder="Instructor full name"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
          />
        </div>

        {/* Designation toggle + editable input */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.submittedTo.showDesignation}
              onChange={(e) =>
                updateSubmittedTo('showDesignation', e.target.checked)
              }
              className="w-4 h-4 rounded accent-emerald-600"
            />
            <span>Show Designation</span>
          </label>
          {data.submittedTo.showDesignation && (
            <div>
              <input
                type="text"
                list="designation-presets"
                value={data.submittedTo.designation}
                onChange={(e) =>
                  updateSubmittedTo('designation', e.target.value)
                }
                placeholder="e.g. Course Instructor, Lecturer, Assistant Professor"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
              <datalist id="designation-presets">
                {DESIGNATION_PRESETS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          )}
        </div>

        {/* Department toggle + editable input */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={data.submittedTo.showDepartment}
              onChange={(e) =>
                updateSubmittedTo('showDepartment', e.target.checked)
              }
              className="w-4 h-4 rounded accent-emerald-600"
            />
            <span>Show Department</span>
          </label>
          {data.submittedTo.showDepartment && (
            <div>
              <input
                type="text"
                list="department-presets"
                value={data.submittedTo.department}
                onChange={(e) =>
                  updateSubmittedTo('department', e.target.value)
                }
                placeholder="Department name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
              <datalist id="department-presets">
                {IUBAT_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Submitted By */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_12px_-8px_rgba(15,23,42,.25)] space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
            3. Submitted By
          </h2>

          {/* Single vs Group toggle */}
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => updateSubmittedBy('mode', 'single')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                data.submittedBy.mode === 'single'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Single
            </button>
            <button
              type="button"
              onClick={() => updateSubmittedBy('mode', 'group')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                data.submittedBy.mode === 'group'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Group (Table)
            </button>
          </div>
        </div>

        {/* SL (Roll Number) Toggle */}
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={data.submittedBy.showSl}
            onChange={(e) => updateSubmittedBy('showSl', e.target.checked)}
            className="w-4 h-4 rounded accent-emerald-600"
          />
          <span>Show SL / Class Roll Number</span>
        </label>

        {data.submittedBy.mode === 'single' ? (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {data.submittedBy.showSl && (
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  SL (Roll)
                </label>
                <input
                  type="text"
                  value={data.submittedBy.single.sl}
                  onChange={(e) => updateSingleStudent('sl', e.target.value)}
                  placeholder="01"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                />
              </div>
            )}
            <div
              className={
                data.submittedBy.showSl ? 'sm:col-span-5' : 'sm:col-span-7'
              }
            >
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={data.submittedBy.single.name}
                onChange={(e) => updateSingleStudent('name', e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
            <div
              className={
                data.submittedBy.showSl ? 'sm:col-span-4' : 'sm:col-span-5'
              }
            >
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Student ID
              </label>
              <input
                type="text"
                value={data.submittedBy.single.id}
                onChange={(e) => updateSingleStudent('id', e.target.value)}
                placeholder="e.g. 23303001"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.submittedBy.group.map((student, idx) => (
              <div
                key={student.uid}
                className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200"
              >
                {data.submittedBy.showSl && (
                  <input
                    type="text"
                    value={student.sl}
                    onChange={(e) =>
                      updateGroupStudent(student.uid, 'sl', e.target.value)
                    }
                    placeholder="SL"
                    className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-center focus:border-emerald-500 outline-none"
                  />
                )}
                <input
                  type="text"
                  value={student.name}
                  onChange={(e) =>
                    updateGroupStudent(student.uid, 'name', e.target.value)
                  }
                  placeholder={`Member ${idx + 1} Name`}
                  className="flex-1 min-w-0 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-emerald-500 outline-none"
                />
                <input
                  type="text"
                  value={student.id}
                  onChange={(e) =>
                    updateGroupStudent(student.uid, 'id', e.target.value)
                  }
                  placeholder="Student ID"
                  className="w-28 sm:w-32 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-emerald-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeGroupMember(student.uid)}
                  disabled={data.submittedBy.group.length <= 1}
                  className="p-1.5 text-slate-400 hover:text-red-600 disabled:opacity-30 transition-colors cursor-pointer"
                  title="Remove member"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addGroupMember}
              className="w-full py-2 rounded-lg border border-dashed border-emerald-400 text-emerald-700 hover:bg-emerald-50 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Group Member
            </button>
          </div>
        )}
      </section>

      {/* Section 4: Section, Program & Date */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_12px_-8px_rgba(15,23,42,.25)] space-y-3.5">
        <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
          4. Section, Program & Date
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Section
            </label>
            <input
              type="text"
              value={data.section}
              onChange={(e) => updateField('section', e.target.value)}
              placeholder="e.g. C"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Program
            </label>
            <input
              type="text"
              list="program-presets"
              value={data.program}
              onChange={(e) => updateField('program', e.target.value)}
              placeholder="e.g. BCSE"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
            <datalist id="program-presets">
              {IUBAT_PROGRAMS.map((prog) => (
                <option key={prog} value={prog} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Submission Date
            </label>
            <input
              type="date"
              value={data.submissionDate}
              onChange={(e) => updateField('submissionDate', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 5: Advanced Typography & Logo Controls */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-8px_rgba(15,23,42,.25)] overflow-hidden">
        <button
          type="button"
          onClick={() => setAdvancedOpen((prev) => !prev)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Sliders className="w-4 h-4 text-emerald-600" />
            Advanced: Text Size, Bold & Logo
          </span>
          {advancedOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {advancedOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-4">
            {/* Custom Logo Upload & Size */}
            <div className="space-y-3 pb-3 border-b border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    University Logo
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Official IUBAT logo is used by default.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {data.customLogoDataUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('customLogoDataUrl', null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-xs font-medium text-slate-700">
                  Main Logo Size
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={data.logoSize}
                    onChange={(e) =>
                      updateField('logoSize', Number(e.target.value))
                    }
                    className="w-24 accent-emerald-600"
                  />
                  <span className="text-xs font-mono text-slate-600 w-10 text-right">
                    {data.logoSize}px
                  </span>
                </div>
              </div>
            </div>

            {/* Individual Typography Controls */}
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-700">
                Individual Text Size & Boldness
              </p>
              <button
                type="button"
                onClick={() => updateField('typography', DEFAULT_TYPOGRAPHY)}
                className="text-xs text-emerald-700 hover:underline cursor-pointer"
              >
                Reset Typography
              </button>
            </div>

            <div className="space-y-2.5">
              {TYPOGRAPHY_LABELS.map(({ key, label, min, max }) => {
                const setting = data.typography[key]
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {label}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={setting.size}
                        onChange={(e) =>
                          updateTypography(key, {
                            size: Number(e.target.value),
                          })
                        }
                        className="w-20 accent-emerald-600"
                      />
                      <span className="text-xs font-mono text-slate-600 w-9 text-right">
                        {setting.size}px
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateTypography(key, { bold: !setting.bold })
                        }
                        className={`w-7 h-7 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                          setting.bold
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-100'
                        }`}
                        title={setting.bold ? 'Bold ON' : 'Bold OFF'}
                      >
                        B
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
