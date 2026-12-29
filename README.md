# IUBAT Cover Page Generator

A 100% client-side, privacy-first **Assignment & Lab Report Cover Page Generator** built for **IUBAT (International University of Business Agriculture and Technology)** students.

Created by **Ace-D-0001** — [GitHub Repository](https://github.com/Ace-D-0001/Iubat-Cover-page-Generator)

## Features

- **No Backend, No Database**: Everything runs locally in your browser and auto-saves to `localStorage`.
- **7 Cover Designs**: Classic IUBAT, Left Aligned, Lab Table, Double Border, Details Table, Colour Band and Formal Report.
- **Cover Studio**: A drag-and-drop editor with text (English and Bangla), tables, shapes, pictures, 12 page borders, layers, snapping guides, undo, several pages, and project files. Code is in `src/studio`.
- **7 Page Types**: Assignment, lab report, report, project report, term paper, practicum report and lab index page.
- **Exact A4 Print & PDF Output**: Locked to `210mm × 297mm` A4 with live overflow detection.
- **Single & Group Table Modes**: Supports individual submissions and multi-student group tables with optional class SL / roll numbers.
- **Advanced Controls**: Adjust individual text sizes, boldness, and main logo size.
- **Export & Share**: One-click **Download PDF**, **Print**, **PNG**, and **Share**.

## Local Development

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
```

`npm run build` also writes a finished HTML file for every page (`scripts/prerender.mjs`) plus the sitemap. Page titles, descriptions and FAQs live in `src/config/site.ts`.

## Deploy on Vercel

Import [Ace-D-0001/Iubat-Cover-page-Generator](https://github.com/Ace-D-0001/Iubat-Cover-page-Generator) in [Vercel](https://vercel.com/new). It is pre-configured via `vercel.json` for zero-config Vite deployment.

## Credits

The Left Aligned and Lab Table designs follow common IUBAT layouts, with reference to [IUBAT_CP_Builder](https://github.com/pranto113015/IUBAT_CP_Builder) (MIT, Pranto Kumar).

## How to Repay

1. Submit other templates or doc links via [GitHub Issues](https://github.com/Ace-D-0001/Iubat-Cover-page-Generator/issues/new?title=Template+Submission).
2. Give a star on [GitHub](https://github.com/Ace-D-0001/Iubat-Cover-page-Generator).
3. Offer me a Cha *(I will accept it!)*.
4. Build something similar and open-source it for students.
