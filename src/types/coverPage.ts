export type DocType =
  | 'assignment'
  | 'lab'
  | 'report'
  | 'project'
  | 'termpaper'
  | 'practicum'
  | 'index'
export type TemplateId =
  | 'classic'
  | 'left'
  | 'labtable'
  | 'double'
  | 'details'
  | 'band'
  | 'formal'
export type SubmissionMode = 'single' | 'group'

export interface StudentEntry {
  uid: string
  sl: string
  name: string
  id: string
}

export interface IndexEntry {
  uid: string
  title: string
  date: string
  page: string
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
  template: TemplateId
  docType: DocType
  headingOn: boolean // "Assignment On" instead of "Assignment"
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
  semester: string
  submissionDate: string // YYYY-MM-DD
  showExperimentDate: boolean
  experimentDate: string // YYYY-MM-DD
  showSignature: boolean
  indexEntries: IndexEntry[]
  indexBlankRows: number
  logoSize: number // height in px
  customLogoDataUrl: string | null
  typography: TypographySettings
}

export const DOC_TYPES: Array<{
  id: DocType
  label: string
  numberLabel: string
  topicLabel: string
}> = [
  { id: 'assignment', label: 'Assignment', numberLabel: 'Assignment', topicLabel: 'Topic' },
  { id: 'lab', label: 'Lab Report', numberLabel: 'Experiment', topicLabel: 'Experiment name' },
  { id: 'report', label: 'Report', numberLabel: 'Report', topicLabel: 'Report title' },
  { id: 'project', label: 'Project Report', numberLabel: 'Project', topicLabel: 'Project title' },
  { id: 'termpaper', label: 'Term Paper', numberLabel: 'Term paper', topicLabel: 'Paper title' },
  { id: 'practicum', label: 'Practicum Report', numberLabel: 'Report', topicLabel: 'Practicum title' },
  { id: 'index', label: 'Index Page', numberLabel: 'Index', topicLabel: 'Title' },
]

export const getDocType = (id: DocType) =>
  DOC_TYPES.find((d) => d.id === id) ?? DOC_TYPES[0]

export const TEMPLATES: Array<{ id: TemplateId; name: string; note: string }> = [
  { id: 'classic', name: 'Classic IUBAT', note: 'Centred, green frame, watermark' },
  { id: 'left', name: 'Left Aligned', note: 'Black frame, details down the left' },
  { id: 'labtable', name: 'Lab Table', note: 'Experiment box, signature and remarks' },
  { id: 'double', name: 'Double Border', note: 'Submitted to and by, side by side' },
  { id: 'details', name: 'Details Table', note: 'Every detail in one ruled table' },
  { id: 'band', name: 'Colour Band', note: 'Modern type with the logo colours' },
  { id: 'formal', name: 'Formal Report', note: 'For project, term paper, practicum' },
]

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

export function getTodayIso(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const DEFAULT_COVER_DATA: CoverPageData = {
  template: 'classic',
  docType: 'assignment',
  headingOn: false,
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
  semester: '',
  submissionDate: getTodayIso(),
  showExperimentDate: false,
  experimentDate: getTodayIso(),
  showSignature: true,
  indexEntries: [
    { uid: 'i1', title: '', date: '', page: '' },
    { uid: 'i2', title: '', date: '', page: '' },
  ],
  indexBlankRows: 10,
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
