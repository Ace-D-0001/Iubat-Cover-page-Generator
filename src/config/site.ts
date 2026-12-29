export type PageRoute =
  | 'home'
  | 'editor'
  | 'assignment'
  | 'group'
  | 'lab'
  | 'project'
  | 'practicum'
  | 'index'
  | 'studio'
  | 'samples'
  | 'support'

export const SITE_URL = 'https://iubat-cover-page-generator.vercel.app'

export const SITE_CONFIG = {
  appName: 'IUBAT Cover Page',
  siteUrl: SITE_URL,
  githubUrl: 'https://github.com/Ace-D-0001/Iubat-Cover-page-Generator',
  submitTemplateUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSfY8S5wBYMw34Dw5irALcR0KWg6dI6RjKGcKOcsFce_duFiXw/viewform?usp=publish-editor',
  suggestFeatureUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSfY8S5wBYMw34Dw5irALcR0KWg6dI6RjKGcKOcsFce_duFiXw/viewform?usp=publish-editor',
} as const

export interface Faq {
  q: string
  a: string
}

export interface PageInfo {
  path: string
  /** Short name for links and breadcrumbs */
  name: string
  title: string
  description: string
  /** Main heading and intro on the editor pages */
  heading?: string
  intro?: string
  /** What belongs on this kind of cover */
  checklist?: string[]
  advice?: string
  faqs?: Faq[]
  noindex?: boolean
}

/**
 * The single source for every page's URL, title, description and FAQ.
 * The browser, the prerendered HTML and the sitemap all read from here.
 */
export const PAGES: Record<PageRoute, PageInfo> = {
  home: {
    path: '/',
    name: 'Home',
    title: 'IUBAT Cover Page Generator: Free Assignment & Lab Report PDF',
    description:
      'Make an IUBAT cover page for free. Pick from 7 designs for assignments, lab reports, projects and practicum reports, fill in your details and download the A4 PDF.',
    faqs: [
      {
        q: 'How do I make an IUBAT cover page?',
        a: 'Choose a design, type your topic, course, teacher and student details, then press Download PDF. The A4 page updates while you type.',
      },
      {
        q: 'Is the IUBAT cover page generator free?',
        a: 'Yes. There is no sign-up, no payment and no watermark from this site on your page.',
      },
      {
        q: 'Can I make a group assignment cover page?',
        a: 'Yes. Switch Submitted by to Group and add a row for each member. Names and IDs appear in a table on the cover.',
      },
      {
        q: 'Does it work on a phone?',
        a: 'Yes. Fill in the form, tap Preview to check the page, then tap Download PDF.',
      },
      {
        q: 'Which cover page design will my teacher accept?',
        a: 'Designs differ between departments and teachers. Classic IUBAT is the most general one here, and Lab Table suits lab reports. If your teacher gave you a format, follow that first.',
      },
      {
        q: 'Where is my information stored?',
        a: 'Only in your own browser, so your draft is there when you come back. Nothing is sent to a server.',
      },
    ],
  },
  editor: {
    path: '/editor',
    name: 'Editor',
    title: 'Cover Page Editor | IUBAT Cover Page Generator',
    description:
      'Edit your IUBAT cover page with a live A4 preview, then download it as a PDF or PNG.',
    noindex: true,
  },
  assignment: {
    path: '/assignment-cover-page',
    name: 'Assignment cover page',
    title: 'IUBAT Assignment Cover Page: Fill In and Download PDF',
    description:
      'Create an IUBAT assignment cover page (front page) with your topic, course, teacher and student ID. Check the A4 page as you type and download the PDF free.',
    heading: 'IUBAT assignment cover page',
    intro:
      'Fill in the form and your assignment front page is ready to print or attach to your file.',
    checklist: [
      'IUBAT logo and the full university name',
      'Assignment number, if your teacher numbers them, and the topic',
      'Course code and course name as written in your course outline',
      'Your teacher’s name, designation and department',
      'Your name, student ID, section and program',
      'The date of submission',
    ],
    advice:
      'Copy the course code and your teacher’s designation from the course outline rather than from memory. They are easy to get wrong and they are the first thing a teacher reads.',
    faqs: [
      {
        q: 'Should the heading say Assignment or Assignment On?',
        a: 'Both are used by IUBAT students. Tick Add “On” in the form if you want “Assignment On” above your topic.',
      },
      {
        q: 'Can I add an assignment number?',
        a: 'Yes. Tick Add a number and type it. The heading becomes, for example, Assignment - 01.',
      },
      {
        q: 'How do I attach the cover to my assignment?',
        a: 'Download the PDF, then merge it in front of your assignment PDF. In Word you can also download the PNG and place it as a full-page picture on page one.',
      },
    ],
  },
  group: {
    path: '/group-assignment-cover-page',
    name: 'Group assignment cover page',
    title: 'IUBAT Group Assignment Cover Page With Member Table',
    description:
      'Make an IUBAT group assignment cover page with every member’s name and ID in a neat table. Add as many members as fit on the page and download the A4 PDF.',
    heading: 'IUBAT group assignment cover page',
    intro:
      'Add a row for each group member and the names and IDs line up in a table on the cover.',
    checklist: [
      'Every member’s full name, spelled as in the student portal',
      'Every member’s student ID',
      'Class serial numbers, if your teacher marks from the attendance sheet',
      'The shared section, program, course and submission date',
    ],
    advice:
      'Ask each member to send their own name and ID as text and paste it in. If the group is large and the page runs over, reduce the table text size under Text size and logo.',
    faqs: [
      {
        q: 'How many group members can I add?',
        a: 'There is no fixed limit. The editor warns you when the table no longer fits on one A4 page.',
      },
      {
        q: 'Can I show class serial numbers in the table?',
        a: 'Yes. Tick Show serial number and an SL column is added before the names.',
      },
    ],
  },
  lab: {
    path: '/lab-report-cover-page',
    name: 'Lab report cover page',
    title: 'IUBAT Lab Report Cover Page: Experiment, Date & Signature',
    description:
      'Create an IUBAT lab report cover page with experiment name and number, experiment date, submission date and a signature box. Free A4 PDF download.',
    heading: 'IUBAT lab report cover page',
    intro:
      'Add the experiment name, number and date. Choose the Lab Table design for a signature and remarks box.',
    checklist: [
      'Department, course code and course name',
      'Experiment number and experiment name',
      'The date you did the experiment and the date you submit the report',
      'Your name, ID, section, program and serial number',
      'Your lab teacher’s name and designation',
      'Space for a signature and remarks',
    ],
    advice:
      'For a full lab notebook, make one cover for each experiment. Your course, teacher and student details are remembered, so only the experiment name, number and dates change.',
    faqs: [
      {
        q: 'How do I add the experiment date?',
        a: 'Under Dates, tick Add experiment date. It appears beside the submission date on every design.',
      },
      {
        q: 'Can I make the index page for my lab notebook too?',
        a: 'Yes. Open the lab index page maker to list your experiments, dates and page numbers.',
      },
    ],
  },
  project: {
    path: '/project-report-cover-page',
    name: 'Project report cover page',
    title: 'IUBAT Project Report Cover Page Maker: Free A4 PDF',
    description:
      'Make an IUBAT project report cover page for one student or a team, with project title, course, supervisor and semester. Download a print-ready A4 PDF.',
    heading: 'IUBAT project report cover page',
    intro:
      'Set the project title, supervisor and team, then choose a formal title page or a modern design.',
    checklist: [
      'The full project title, matching your approved proposal',
      'Course code and course name',
      'Supervisor or course teacher, with designation and department',
      'Team members with student IDs',
      'Semester and submission date',
    ],
    advice:
      'Long titles read better on two or three balanced lines. Press Enter in the title box to choose where a line breaks.',
    faqs: [
      {
        q: 'Can I use this for a term paper?',
        a: 'Yes. Choose Term Paper as the page type. The same designs are available.',
      },
      {
        q: 'Which design suits a project report?',
        a: 'Formal Report works well for bound copies. Colour Band and Double Border suit class projects.',
      },
    ],
  },
  practicum: {
    path: '/practicum-report-cover-page',
    name: 'Practicum report cover page',
    title: 'IUBAT Practicum Report Cover Page (Internship) Maker',
    description:
      'Make a clean IUBAT practicum or internship report title page with your report title, supervisor, program, student ID and semester. Free A4 PDF download.',
    heading: 'IUBAT practicum report cover page',
    intro:
      'A formal title page for your practicum or internship report, with your title first and the university at the foot.',
    checklist: [
      'The full report title, including the organisation’s name',
      'Your name, student ID and program',
      'Your supervisor’s name, designation and department',
      'Semester and date of submission',
    ],
    advice:
      'Practicum reports usually have a set format. Check with your supervisor or department before you print and bind the final copy, and use this page for drafts if they give you their own.',
    faqs: [
      {
        q: 'Is this the required practicum format?',
        a: 'No. This is an independent student tool. Your department or supervisor decides the required format, so confirm it with them first.',
      },
      {
        q: 'Can I use it for an internship report?',
        a: 'Yes. Practicum is the name IUBAT students use for the internship course, and the same details are needed on the title page.',
      },
    ],
  },
  index: {
    path: '/lab-index-page',
    name: 'Lab index page',
    title: 'IUBAT Lab Index Page Maker: Experiment List PDF',
    description:
      'Make an index page for your IUBAT lab notebook with experiment names, dates, page numbers and a signature column. Leave blank rows to fill in by hand.',
    heading: 'IUBAT lab index page',
    intro:
      'List your experiments, or print the table with blank rows and fill it in during the semester.',
    checklist: [
      'Course code and course name',
      'Your name, student ID, section and program',
      'One row for each experiment, with date and page number',
      'A signature column for your lab teacher',
    ],
    advice:
      'Print the index at the start of the semester with blank rows and get each entry signed on the day. It is easier than collecting every signature in the last week.',
    faqs: [
      {
        q: 'Can I print an empty index table?',
        a: 'Yes. Remove the typed rows you do not need and set how many blank rows you want.',
      },
    ],
  },
  studio: {
    path: '/cover-studio',
    name: 'Cover Studio',
    title: 'IUBAT Cover Studio: Drag and Drop Cover Page Editor',
    description:
      'Design your own IUBAT cover page. Drag text, tables, logos and shapes, pick from 12 borders, write in Bangla or English, and download the A4 PDF free.',
    heading: 'IUBAT Cover Studio',
    intro:
      'A full drag-and-drop editor. Start from any design, then move, resize and restyle every part.',
    checklist: [
      'Start from any of the 7 cover designs, the lab index or a blank page',
      'Move, resize and turn text, tables, pictures and shapes, with guides that help you line things up',
      'Choose from 12 page borders, and set the watermark and paper colour',
      'Write in English or Bangla',
      'Add more pages and download them as one PDF',
      'Save a project file and carry on from another device',
    ],
    faqs: [
      {
        q: 'Can I use the Cover Studio on a phone?',
        a: 'Yes. Drag with one finger and use the tabs along the bottom to add pieces or change how they look.',
      },
      {
        q: 'Do I have to start from nothing?',
        a: 'No. The studio opens with your own cover already filled in, and each part can be moved or changed.',
      },
    ],
  },
  samples: {
    path: '/cover-page-samples',
    name: 'Samples and blank PDFs',
    title: 'IUBAT Cover Page Samples: Front Page PDF Download',
    description:
      'See 9 IUBAT cover page samples for assignments, lab reports, group work and projects. Download a blank front page PDF to print, or fill one in online for free.',
    heading: 'IUBAT cover page samples and blank PDFs',
    intro: 'Look at every design, and download a blank front page to print and fill in by hand.',
    faqs: [
      {
        q: 'Can I download a blank IUBAT assignment front page?',
        a: 'Yes. Press Blank PDF under any sample. It is A4, so print it at 100% scale and write your details on the dotted lines.',
      },
      {
        q: 'Are these official IUBAT cover pages?',
        a: 'No. They follow layouts that IUBAT students commonly use, but this is an independent student project. If your teacher or department gave you a format, use that one.',
      },
      {
        q: 'Can I get a sample with my own details typed in?',
        a: 'Yes. Open the editor, choose the same design and type your details. The PDF you download will be filled in.',
      },
    ],
  },
  support: {
    path: '/support',
    name: 'Help and feedback',
    title: 'Help & Template Requests | IUBAT Cover Page Generator',
    description:
      'Get help saving your IUBAT cover page as a PDF, send in your department’s cover page format, or suggest a feature for this free student project.',
    faqs: [
      {
        q: 'What is the difference between Download PDF and Print?',
        a: 'Download PDF saves a file straight away. Print opens your browser’s print window, where you can print on paper or choose Save as PDF for selectable text.',
      },
      {
        q: 'The printed page has extra margins. What do I do?',
        a: 'In the print window, set paper size to A4, margins to None and scale to 100%. Turn on Background graphics so the colours print.',
      },
      {
        q: 'Where are my details saved?',
        a: 'In this browser’s local storage, so you can return to your draft. They are not sent anywhere. Reset all, or clearing your browser data, removes them.',
      },
    ],
  },
}

export const ROUTE_PATHS = Object.fromEntries(
  Object.entries(PAGES).map(([route, page]) => [route, page.path]),
) as Record<PageRoute, string>

export const EDITOR_ROUTES: PageRoute[] = [
  'editor', 'assignment', 'group', 'lab', 'project', 'practicum', 'index',
]

/** Editor pages that have their own search landing page. */
export const COVER_ROUTES: PageRoute[] = [
  ...EDITOR_ROUTES.filter((r) => r !== 'editor'),
  'studio',
  'samples',
]

export function routeFromPath(pathname: string, hash = ''): PageRoute {
  const clean = (s: string) => `/${s.replace(/^[#/]+|\/+$/g, '').toLowerCase()}`
  const find = (path: string) =>
    (Object.keys(PAGES) as PageRoute[]).find((r) => PAGES[r].path === path)
  const byPath = find(clean(pathname))
  if (byPath && byPath !== 'home') return byPath
  return find(clean(hash)) ?? 'home'
}

export function structuredData(route: PageRoute): object[] {
  const page = PAGES[route]
  const url = `${SITE_URL}${page.path}`
  const blocks: object[] = []
  if (route === 'home') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'IUBAT Cover Page Generator',
      alternateName: ['IUBAT Cover Page', 'IUBAT Cover Page Maker'],
      url: `${SITE_URL}/`,
    })
  } else {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'IUBAT Cover Page Generator', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.name, item: url },
      ],
    })
  }
  if (route !== 'support' && route !== 'samples') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: page.heading ?? 'IUBAT Cover Page Generator',
      url,
      description: page.description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
    })
  }
  if (page.faqs?.length) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    })
  }
  return blocks
}
