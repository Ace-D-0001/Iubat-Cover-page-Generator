export type DocType = 'assignment' | 'lab' | 'report'
export type SubmissionMode = 'single' | 'group'

export interface StudentEntry {
  uid: string
  sl: string
  name: string
  id: string
}

export interface TextStyleSetting {
  size: number // px on 794x1123 A4 canvas
  bold: boolean
}

export interface TypographySettings {
  universityTitle: TextStyleSetting
  docTypeHeading: TextStyleSetting
  topic: TextStyleSetting
  courseInfo: TextStyleSetting
  sectionHeading: TextStyleSetting
  submittedToDetails: TextStyleSetting
  submittedByDetails: TextStyleSetting
  programSection: TextStyleSetting
  submissionDate: TextStyleSetting
}

export interface CoverPageData {
  docType: DocType
  showNumber: boolean
  docNumber: string
  topic: string
  courseCode: string
  courseName: string
  submittedTo: {
    name: string
    showDesignation: boolean
    designation: string
    showDepartment: boolean
    department: string
    university: string
  }
  submittedBy: {
    mode: SubmissionMode
    showSl: boolean
    single: {
      sl: string
      name: string
      id: string
    }
    group: StudentEntry[]
  }
  section: string
  program: string
  submissionDate: string // YYYY-MM-DD
  logoSize: number // height in px
  customLogoDataUrl: string | null
  typography: TypographySettings
}

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  universityTitle: { size: 21, bold: true },
  docTypeHeading: { size: 24, bold: true },
  topic: { size: 16, bold: true },
  courseInfo: { size: 15, bold: true },
  sectionHeading: { size: 21, bold: true },
  submittedToDetails: { size: 15, bold: true },
  submittedByDetails: { size: 15, bold: false },
  programSection: { size: 15, bold: true },
  submissionDate: { size: 15, bold: true },
}

export const IUBAT_DEPARTMENTS = [
  'Department of Computer Science and Engineering (CSE)',
  'Department of Electrical and Electronic Engineering (EEE)',
  'Department of Civil Engineering (CE)',
  'Department of Mechanical Engineering (ME)',
  'College of Business Administration (CBA)',
  'Department of Economics',
  'College of Agricultural Sciences (CAS)',
  'College of Tourism and Hospitality Management (CTHM)',
  'College of Nursing',
  'Department of English',
]

export const IUBAT_PROGRAMS = [
  'BCSE',
  'BEEE',
  'BCE',
  'BSME',
  'BBA',
  'BAEcon',
  'BSAg',
  'BTHM',
  'BSN',
  'BA in English',
  'MBA',
]

export const DESIGNATION_PRESETS = [
  'Course Instructor',
  'Lecturer',
  'Senior Lecturer',
  'Assistant Professor',
  'Associate Professor',
  'Professor',
]

function getTodayIso(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const DEFAULT_COVER_DATA: CoverPageData = {
  docType: 'assignment',
  showNumber: false,
  docNumber: '01',
  topic: 'Enter Your Assignment or Lab Report Topic Here',
  courseCode: 'CSE 101',
  courseName: 'Introduction to Computer Science',
  submittedTo: {
    name: 'Faculty Name',
    showDesignation: true,
    designation: 'Course Instructor',
    showDepartment: true,
    department: 'Department of Computer Science and Engineering (CSE)',
    university: 'IUBAT',
  },
  submittedBy: {
    mode: 'single',
    showSl: false,
    single: {
      sl: '01',
      name: 'Student Name',
      id: '23303001',
    },
    group: [
      { uid: '1', sl: '01', name: 'Student One', id: '23303001' },
      { uid: '2', sl: '02', name: 'Student Two', id: '23303002' },
    ],
  },
  section: 'A',
  program: 'BCSE',
  submissionDate: getTodayIso(),
  logoSize: 92,
  customLogoDataUrl: null,
  typography: DEFAULT_TYPOGRAPHY,
}

export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  if (!y || !m || !d) return isoDate
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
