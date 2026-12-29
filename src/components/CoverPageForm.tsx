import React, { useId } from 'react'
import { ChevronDown, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react'
import { Memory } from '../lib'
import {
  CoverPageData,
  DEFAULT_COVER_DATA,
  DEFAULT_TYPOGRAPHY,
  DESIGNATION_PRESETS,
  DOC_TYPES,
  IUBAT_DEPARTMENTS,
  IUBAT_PROGRAMS,
  IndexEntry,
  TypographySettings,
  getDocType,
} from '../types/coverPage'

interface CoverPageFormProps {
  data: CoverPageData
  memory: Memory
  onChange: (next: CoverPageData) => void
  onResetAll: () => void
}

const TYPOGRAPHY_LABELS: Array<{
  key: keyof TypographySettings
  label: string
  min: number
  max: number
}> = [
  { key: 'universityTitle', label: 'University name', min: 14, max: 30 },
  { key: 'docTypeHeading', label: 'Page heading', min: 14, max: 32 },
  { key: 'topic', label: 'Topic', min: 12, max: 26 },
  { key: 'courseInfo', label: 'Course', min: 12, max: 22 },
  { key: 'sectionHeading', label: 'Submitted to / by headings', min: 14, max: 28 },
  { key: 'submittedToDetails', label: 'Teacher details', min: 11, max: 22 },
  { key: 'submittedByDetails', label: 'Student details and table', min: 11, max: 22 },
  { key: 'programSection', label: 'Section and program', min: 11, max: 22 },
  { key: 'submissionDate', label: 'Dates', min: 11, max: 22 },
]

const SAMPLE_VALUES = new Set([
  DEFAULT_COVER_DATA.topic,
  DEFAULT_COVER_DATA.courseCode,
  DEFAULT_COVER_DATA.courseName,
  DEFAULT_COVER_DATA.submittedTo.name,
  DEFAULT_COVER_DATA.submittedBy.single.name,
  ...DEFAULT_COVER_DATA.submittedBy.group.flatMap((g) => [g.name, g.id]),
])

const inputClass =
  'w-full rounded-md border border-slate-400/70 bg-white px-3 text-base sm:text-[15px] text-slate-900 placeholder:text-slate-500 focus:border-leaf focus:outline-2 focus:outline-offset-0 focus:outline-leaf/40'

/** Tapping a box that still has sample text selects it, so typing replaces it. */
const selectSample = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  if (SAMPLE_VALUES.has(e.target.value)) e.target.select()
}

function Field({
  label,
  value,
  onValue,
  options,
  multiline,
  className = '',
  ...rest
}: {
  label: string
  value: string
  onValue: (value: string) => void
  options?: string[]
  multiline?: boolean
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={2}
          value={value}
          placeholder={rest.placeholder}
          onFocus={selectSample}
          onChange={(e) => onValue(e.target.value)}
          className={`${inputClass} py-2.5 leading-snug`}
        />
      ) : (
        <input
          {...rest}
          id={id}
          type={rest.type ?? 'text'}
          list={options ? `${id}-list` : undefined}
          value={value}
          onFocus={selectSample}
          onChange={(e) => onValue(e.target.value)}
          className={`${inputClass} h-11`}
        />
      )}
      {options && (
        <datalist id={`${id}-list`}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </div>
  )
}

function Tick({
  label,
  checked,
  onCheck,
}: {
  label: string
  checked: boolean
  onCheck: (checked: boolean) => void
}) {
  return (
    <label className="inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-slate-800">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onCheck(e.target.checked)}
        className="h-[18px] w-[18px] accent-leaf"
      />
      {label}
    </label>
  )
}

function Group({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="border-t border-forest/15 p-4 first:border-t-0 sm:p-6">
      <div className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-forest">{title}</h2>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
const addButton =
  'press inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-leaf px-4 text-sm font-semibold text-leaf hover:bg-leaf hover:text-white'
const removeButton =
  'flex h-11 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-30'

export const CoverPageForm: React.FC<CoverPageFormProps> = ({
  data,
  memory,
  onChange,
  onResetAll,
}) => {
  const type = getDocType(data.docType)
  const isIndex = data.docType === 'index'
  const { submittedTo, submittedBy } = data

  const set = (patch: Partial<CoverPageData>) => onChange({ ...data, ...patch })
  const setTo = (patch: Partial<CoverPageData['submittedTo']>) =>
    set({ submittedTo: { ...submittedTo, ...patch } })
  const setBy = (patch: Partial<CoverPageData['submittedBy']>) =>
    set({ submittedBy: { ...submittedBy, ...patch } })
  const setMember = (uid: string, patch: Partial<Record<'sl' | 'name' | 'id', string>>) =>
    setBy({ group: submittedBy.group.map((s) => (s.uid === uid ? { ...s, ...patch } : s)) })
  const setEntry = (uid: string, patch: Partial<IndexEntry>) =>
    set({ indexEntries: data.indexEntries.map((e) => (e.uid === uid ? { ...e, ...patch } : e)) })
  const setType = (
    key: keyof TypographySettings,
    patch: Partial<{ size: number; bold: boolean }>,
  ) =>
    set({ typography: { ...data.typography, [key]: { ...data.typography[key], ...patch } } })

  const handleTeacher = (name: string) => {
    const known = memory.teachers.find((t) => t.name === name)
    setTo(known ? { ...known } : { name })
  }
  const handleCourse = (courseCode: string) => {
    const known = memory.courses.find((c) => c.code === courseCode)
    set(known ? { courseCode, courseName: known.name } : { courseCode })
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') set({ customLogoDataUrl: reader.result })
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="rounded-lg border border-forest/15 bg-white"
    >
      <Group
        title="What is it?"
        action={
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear everything you typed and start again?')) onResetAll()
            }}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm text-slate-600 hover:text-red-700"
          >
            <RotateCcw className="h-4 w-4" /> Reset all
          </button>
        }
      >
        <div role="group" aria-label="Page type" className="flex flex-wrap gap-2">
          {DOC_TYPES.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={data.docType === d.id}
              onClick={() => set({ docType: d.id })}
              className={`press h-10 cursor-pointer rounded-md border px-3.5 text-sm font-medium ${
                data.docType === d.id
                  ? 'border-leaf bg-leaf text-white'
                  : 'border-slate-300 text-slate-800 hover:border-leaf'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {!isIndex && (
          <>
            <Field
              label={type.topicLabel}
              multiline
              value={data.topic}
              onValue={(topic) => set({ topic })}
              placeholder={type.topicLabel}
            />
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <Tick
                label={`Add ${type.numberLabel.toLowerCase()} number`}
                checked={data.showNumber}
                onCheck={(showNumber) => set({ showNumber })}
              />
              {data.showNumber && (
                <input
                  aria-label={`${type.numberLabel} number`}
                  value={data.docNumber}
                  onChange={(e) => set({ docNumber: e.target.value })}
                  className={`${inputClass} h-9 !w-20`}
                />
              )}
              <Tick
                label={`Heading says “${type.label} On”`}
                checked={data.headingOn}
                onCheck={(headingOn) => set({ headingOn })}
              />
            </div>
          </>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            label="Course code"
            value={data.courseCode}
            onValue={handleCourse}
            options={memory.courses.map((c) => c.code)}
            placeholder="CSE 101"
          />
          <Field
            className="sm:col-span-2"
            label="Course name"
            value={data.courseName}
            onValue={(courseName) => set({ courseName })}
            placeholder="Introduction to Computer Science"
          />
        </div>
      </Group>

      <Group
        title="Submitted by"
        action={
          <div role="group" aria-label="Single or group" className="flex rounded-md border border-slate-300 p-0.5">
            {(['single', 'group'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={submittedBy.mode === mode}
                onClick={() => setBy({ mode })}
                className={`h-8 cursor-pointer rounded px-3.5 pointer-coarse:h-10 text-sm font-medium ${
                  submittedBy.mode === mode ? 'bg-leaf text-white' : 'text-slate-700'
                }`}
              >
                {mode === 'single' ? 'Single' : 'Group'}
              </button>
            ))}
          </div>
        }
      >
        {submittedBy.mode === 'single' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Student name"
              value={submittedBy.single.name}
              onValue={(name) => setBy({ single: { ...submittedBy.single, name } })}
              autoComplete="name"
            />
            <Field
              label="Student ID"
              value={submittedBy.single.id}
              onValue={(id) => setBy({ single: { ...submittedBy.single, id } })}
              inputMode="numeric"
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            {submittedBy.group.map((s, i) => (
              <div key={s.uid} className="row-in flex items-center gap-2">
                {submittedBy.showSl && (
                  <input
                    aria-label={`Member ${i + 1} serial number`}
                    value={s.sl}
                    onChange={(e) => setMember(s.uid, { sl: e.target.value })}
                    placeholder="SL"
                    className={`${inputClass} h-11 !w-12 shrink-0 !px-1 text-center`}
                  />
                )}
                <input
                  aria-label={`Member ${i + 1} name`}
                  value={s.name}
                  onFocus={selectSample}
                  onChange={(e) => setMember(s.uid, { name: e.target.value })}
                  placeholder={`Member ${i + 1} name`}
                  className={`${inputClass} h-11 min-w-0 flex-1`}
                />
                <input
                  aria-label={`Member ${i + 1} ID`}
                  value={s.id}
                  onFocus={selectSample}
                  inputMode="numeric"
                  onChange={(e) => setMember(s.uid, { id: e.target.value })}
                  placeholder="ID"
                  className={`${inputClass} h-11 !w-[6.75rem] shrink-0`}
                />
                <button
                  type="button"
                  aria-label={`Remove member ${i + 1}`}
                  disabled={submittedBy.group.length <= 1}
                  onClick={() => setBy({ group: submittedBy.group.filter((g) => g.uid !== s.uid) })}
                  className={removeButton}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={addButton}
              onClick={() =>
                setBy({
                  group: [
                    ...submittedBy.group,
                    {
                      uid: newId(),
                      sl: String(submittedBy.group.length + 1).padStart(2, '0'),
                      name: '',
                      id: '',
                    },
                  ],
                })
              }
            >
              <Plus className="h-4 w-4" /> Add member
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Section"
            value={data.section}
            onValue={(section) => set({ section })}
            placeholder="A"
          />
          <Field
            label="Program"
            value={data.program}
            onValue={(program) => set({ program })}
            options={IUBAT_PROGRAMS}
            placeholder="BCSE"
          />
        </div>
        {!isIndex && (
          <div className="flex flex-wrap items-center gap-x-4">
            <Tick
              label="Show serial number (class roll)"
              checked={submittedBy.showSl}
              onCheck={(showSl) => setBy({ showSl })}
            />
            {submittedBy.showSl && submittedBy.mode === 'single' && (
              <input
                aria-label="Serial number"
                value={submittedBy.single.sl}
                onChange={(e) =>
                  setBy({ single: { ...submittedBy.single, sl: e.target.value } })
                }
                className={`${inputClass} h-9 !w-20`}
              />
            )}
          </div>
        )}
      </Group>

      {isIndex ? (
        <Group title="Experiments">
          <div className="space-y-2.5">
            {data.indexEntries.map((entry, i) => (
              <div key={entry.uid} className="row-in flex flex-wrap items-center gap-2 max-sm:border-b max-sm:border-slate-200 max-sm:pb-3">
                <input
                  aria-label={`Experiment ${i + 1} name`}
                  value={entry.title}
                  onChange={(e) => setEntry(entry.uid, { title: e.target.value })}
                  placeholder={`Experiment ${i + 1} name`}
                  className={`${inputClass} h-11 min-w-0 flex-1 max-sm:basis-full`}
                />
                <input
                  aria-label={`Experiment ${i + 1} date`}
                  value={entry.date}
                  onChange={(e) => setEntry(entry.uid, { date: e.target.value })}
                  placeholder="DD/MM/YY"
                  className={`${inputClass} h-11 !w-28`}
                />
                <input
                  aria-label={`Experiment ${i + 1} page`}
                  value={entry.page}
                  onChange={(e) => setEntry(entry.uid, { page: e.target.value })}
                  placeholder="Page"
                  className={`${inputClass} h-11 !w-16`}
                />
                <button
                  type="button"
                  aria-label={`Remove experiment ${i + 1}`}
                  onClick={() =>
                    set({ indexEntries: data.indexEntries.filter((e) => e.uid !== entry.uid) })
                  }
                  className={removeButton}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={addButton}
              onClick={() =>
                set({
                  indexEntries: [
                    ...data.indexEntries,
                    { uid: newId(), title: '', date: '', page: '' },
                  ],
                  indexBlankRows: Math.max(0, data.indexBlankRows - 1),
                })
              }
            >
              <Plus className="h-4 w-4" /> Add experiment
            </button>
          </div>
          <label className="flex items-center justify-between gap-4 text-sm text-slate-800">
            Blank rows to fill in by hand: {data.indexBlankRows}
            <input
              type="range"
              min={0}
              max={16}
              value={data.indexBlankRows}
              onChange={(e) => set({ indexBlankRows: Number(e.target.value) })}
              className="w-36 accent-leaf"
            />
          </label>
          <Tick
            label="Signature column"
            checked={data.showSignature}
            onCheck={(showSignature) => set({ showSignature })}
          />
        </Group>
      ) : (
        <>
          <Group title="Submitted to">
            <Field
              label="Teacher’s name"
              value={submittedTo.name}
              onValue={handleTeacher}
              options={memory.teachers.map((t) => t.name)}
            />
            <div>
              <Tick
                label="Show designation"
                checked={submittedTo.showDesignation}
                onCheck={(showDesignation) => setTo({ showDesignation })}
              />
              {submittedTo.showDesignation && (
                <Field
                  className="mt-1 [&>label]:sr-only"
                  label="Designation"
                  value={submittedTo.designation}
                  onValue={(designation) => setTo({ designation })}
                  options={DESIGNATION_PRESETS}
                />
              )}
            </div>
            <div>
              <Tick
                label="Show department"
                checked={submittedTo.showDepartment}
                onCheck={(showDepartment) => setTo({ showDepartment })}
              />
              {submittedTo.showDepartment && (
                <Field
                  className="mt-1 [&>label]:sr-only"
                  label="Department"
                  value={submittedTo.department}
                  onValue={(department) => setTo({ department })}
                  options={IUBAT_DEPARTMENTS}
                />
              )}
            </div>
          </Group>

          <Group title="Dates">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Submission date"
                type="date"
                value={data.submissionDate}
                onValue={(submissionDate) => set({ submissionDate })}
              />
              <Field
                label="Semester (optional)"
                value={data.semester}
                onValue={(semester) => set({ semester })}
                placeholder="Fall 2026"
              />
            </div>
            <Tick
              label={data.docType === 'lab' ? 'Add experiment date' : 'Add assigned date'}
              checked={data.showExperimentDate}
              onCheck={(showExperimentDate) => set({ showExperimentDate })}
            />
            {data.showExperimentDate && (
              <Field
                className="sm:w-1/2 sm:pr-2"
                label={data.docType === 'lab' ? 'Experiment date' : 'Assigned date'}
                type="date"
                value={data.experimentDate}
                onValue={(experimentDate) => set({ experimentDate })}
              />
            )}
            {data.template === 'labtable' && (
              <div>
                <Tick
                  label="Signature and remarks box"
                  checked={data.showSignature}
                  onCheck={(showSignature) => set({ showSignature })}
                />
              </div>
            )}
          </Group>
        </>
      )}

      <details className="group border-t border-forest/15">
        <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-display text-lg font-bold text-forest sm:px-6 [&::-webkit-details-marker]:hidden">
          Text size and logo
          <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-1 px-4 pb-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <p className="text-sm text-slate-700">The IUBAT logo is used unless you upload another.</p>
            <div className="flex gap-2">
              {data.customLogoDataUrl && (
                <button
                  type="button"
                  onClick={() => set({ customLogoDataUrl: null })}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4" /> Remove
                </button>
              )}
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-800 focus-within:outline-2 focus-within:outline-leaf hover:border-leaf">
                <Upload className="h-4 w-4" /> Upload logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
              </label>
            </div>
          </div>
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm text-slate-800">
            Logo size
            <span className="flex items-center gap-3">
              <input
                type="range"
                min={50}
                max={150}
                value={data.logoSize}
                onChange={(e) => set({ logoSize: Number(e.target.value) })}
                className="w-28 accent-leaf"
              />
              <span className="w-7 text-right tabular-nums">{data.logoSize}</span>
              <span className="w-9" />
            </span>
          </label>
          {TYPOGRAPHY_LABELS.map(({ key, label, min, max }) => {
            const setting = data.typography[key]
            return (
              <div key={key} className="flex min-h-11 items-center justify-between gap-3 text-sm text-slate-800">
                <span className="min-w-0">{label}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <input
                    type="range"
                    aria-label={`${label} size`}
                    min={min}
                    max={max}
                    value={setting.size}
                    onChange={(e) => setType(key, { size: Number(e.target.value) })}
                    className="w-28 accent-leaf"
                  />
                  <span className="w-7 text-right tabular-nums">{setting.size}</span>
                  <button
                    type="button"
                    aria-label={`${label} bold`}
                    aria-pressed={setting.bold}
                    onClick={() => setType(key, { bold: !setting.bold })}
                    className={`h-9 w-9 cursor-pointer rounded-md border font-bold ${
                      setting.bold
                        ? 'border-leaf bg-leaf text-white'
                        : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    B
                  </button>
                </span>
              </div>
            )
          })}
          <button
            type="button"
            onClick={() =>
              set({ typography: DEFAULT_TYPOGRAPHY, logoSize: DEFAULT_COVER_DATA.logoSize })
            }
            className="mt-2 min-h-9 cursor-pointer text-sm font-semibold text-leaf underline underline-offset-4"
          >
            Reset sizes
          </button>
        </div>
      </details>
    </form>
  )
}
