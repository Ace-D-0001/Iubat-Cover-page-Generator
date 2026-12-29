import {
  CoverPageData,
  DEFAULT_COVER_DATA,
  DEFAULT_TYPOGRAPHY,
  getTodayIso,
} from './types/coverPage'

const STORAGE_KEY = 'iubat-cover-page-v1'
const MEMORY_KEY = 'iubat-cover-memory-v1'

/** Read the saved draft, filling in anything an older version did not have. */
export function loadSavedData(): CoverPageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_COVER_DATA
    const parsed = JSON.parse(raw) as Partial<CoverPageData> & { savedOn?: string }
    const { savedOn, ...saved } = parsed
    const base = DEFAULT_COVER_DATA
    const today = getTodayIso()
    // A date that was "today" when the draft was saved should be today now.
    // A date the student picked on purpose is left alone.
    const wasToday = savedOn
      ? saved.submissionDate === savedOn
      : !!saved.submissionDate && saved.submissionDate < today
    return {
      ...base,
      ...saved,
      submissionDate: wasToday ? today : (saved.submissionDate ?? today),
      submittedTo: { ...base.submittedTo, ...saved.submittedTo },
      submittedBy: {
        ...base.submittedBy,
        ...saved.submittedBy,
        single: { ...base.submittedBy.single, ...saved.submittedBy?.single },
        group: saved.submittedBy?.group?.length
          ? saved.submittedBy.group
          : base.submittedBy.group,
      },
      typography: { ...DEFAULT_TYPOGRAPHY, ...saved.typography },
    }
  } catch {
    return DEFAULT_COVER_DATA
  }
}

export function saveData(data: CoverPageData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, savedOn: getTodayIso() }))
  } catch {
    // Storage can be full (large custom logo) or blocked. The editor still works.
  }
}

export interface Memory {
  teachers: Array<{ name: string; designation: string; department: string }>
  courses: Array<{ code: string; name: string }>
}

export function loadMemory(): Memory {
  try {
    const m = JSON.parse(localStorage.getItem(MEMORY_KEY) ?? '{}') as Partial<Memory>
    return { teachers: m.teachers ?? [], courses: m.courses ?? [] }
  } catch {
    return { teachers: [], courses: [] }
  }
}

/** Called on export: keep this teacher and course as suggestions for next time. */
export function rememberDetails(data: CoverPageData): Memory {
  const m = loadMemory()
  const sample = DEFAULT_COVER_DATA
  const { name, designation, department } = data.submittedTo
  if (name.trim() && name !== sample.submittedTo.name) {
    m.teachers = [
      { name, designation, department },
      ...m.teachers.filter((t) => t.name !== name),
    ].slice(0, 30)
  }
  if (data.courseCode.trim() && data.courseName !== sample.courseName) {
    m.courses = [
      { code: data.courseCode, name: data.courseName },
      ...m.courses.filter((c) => c.code !== data.courseCode),
    ].slice(0, 40)
  }
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(m))
  } catch {
    // Suggestions are optional.
  }
  return m
}

export function clearSaved() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(MEMORY_KEY)
  } catch {
    // ignore
  }
}

/** Names of fields that still hold the sample text. */
export function sampleFields(data: CoverPageData): string[] {
  const s = DEFAULT_COVER_DATA
  const found: string[] = []
  const isIndex = data.docType === 'index'
  if (!isIndex && data.topic === s.topic) found.push('topic')
  if (!isIndex && data.submittedTo.name === s.submittedTo.name) found.push('teacher name')
  const { mode, single, group } = data.submittedBy
  if (
    mode === 'single'
      ? single.name === s.submittedBy.single.name
      : group.some((g) => s.submittedBy.group.some((d) => d.name === g.name))
  )
    found.push('student name')
  return found
}

export function exportFileName(data: CoverPageData, ext: 'pdf' | 'png') {
  const course = (data.courseCode || 'IUBAT').trim().replace(/[^a-zA-Z0-9_-]+/g, '_')
  const type = data.docType[0].toUpperCase() + data.docType.slice(1)
  return `${course}_${type}_CoverPage.${ext}`
}
