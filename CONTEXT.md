# IUBAT Cover Page Generator — Project Context

## Overview
We are building a web-based **IUBAT Cover Page Generator** for students at the **International University of Business Agriculture and Technology (IUBAT)**. The application will allow students to fill out their course, instructor, and student/group details, preview an exact A4-formatted cover page in real time, and export it as a print-ready **PDF** (and optionally **DOCX**).

---

## Reference Layout & Visual Specification
Based on the reference IUBAT Assignment Cover Page PDF, the standard layout has the following exact structure and styling:

1. **Page Frame & Typography**
   - **Paper Size**: A4 (`210mm × 297mm`)
   - **Page Border**: Thin solid green border (`#228B22` / `#1E7E34`) framing the page content.
   - **Font**: Classic academic serif (`Times New Roman` / `Georgia` / `Liberation Serif`).
   - **Watermark**: Large, low-opacity IUBAT logo watermark centered in the middle of the page.

2. **Header**
   - Centered **IUBAT Logo** at the top.
   - University Name in bold green serif:
     > **IUBAT-International University of Business Agriculture and Technology**

3. **Document Type & Title**
   - **Type Heading** (bold, centered, e.g., `Assignment On`, `Lab Report On`, `Project Report On`).
   - **Topic Title** (bold, centered, multi-line supported).

4. **Course Details**
   - `Course Code : <Code>` (e.g., `CSE 4357`)
   - `Course Name : <Title>` (e.g., `Principles and Techniques of Data Science`)

5. **Submitted To**
   - Underlined bold heading: **`Submitted To`**
   - Faculty Name (e.g., `<Faculty Name>`)
   - Designation (e.g., `Course Instructor`)
   - Department (e.g., `Department of Computer Science and Engineering (CSE)`)
   - `IUBAT`

6. **Submitted By**
   - Underlined bold heading: **`Submitted By`**
   - **Student Table** (supports both individual and group submissions):
     | Name | ID |
     | :--- | :--- |
     | Student 1 | ID 1 |
     | Student 2 | ID 2 |
     *(Light gray header background, bordered cells, centered text)*
   - **Program & Section**: `Section: <Section> | Program: <Program>` (e.g., `Section: C | Program: BCSE`)

7. **Footer**
   - `Date of Submission: <Month DD, YYYY>` (e.g., `December 21, 2026`)

---

## Key Features to Build
- **Live A4 Preview**: Real-time rendering matching the reference PDF layout.
- **Individual & Group Support**: Add/remove student rows dynamically in the `Submitted By` table.
- **Template Presets**: Switch between `Assignment On`, `Lab Report On`, `Project Report On`, etc.
- **Local Persistence**: Save student/program details in `localStorage` for quick reuse.
- **Export**: One-click **Download PDF** (clean A4 print/PDF output) and optional **DOCX** export.

---

## Imported Reference

The supplied reference document is `Coverpage_Filled.pdf` from `d:\xpl\Coverpage_Filled.pdf`. Its content is:

- Topic: `Multi-Source Data Integration and Predictive Modeling for Fantasy Premier League (FPL) Points, Captaincy & Optimal Squad`
- Type heading: `Assignment On`
- Course code: `CSE 4357`
- Course name: `Principles and Techniques of Data Science`
- Faculty: `Jabunnesa Jahan Sara`
- Designation: `Course Instructor`
- Department: `Department of Computer Science and Engineering (CSE)`
- Institution: `IUBAT`
- Students:
  - `Moshiur Rahaman` - `23303156`
  - `Nishat Tasnim Rose` - `23303182`
  - `Tamima Alam` - `23303266`
  - `Ayasha Anika` - `23303063`
- Section: `C`
- Program: `BCSE`
- Date: `December 21, 2026`

### Confirmed Cover-Page Structure

1. Green outer border around the full A4 page.
2. The IUBAT emblem above the official-style university name.
3. The university name is in a green, bold, Times-serif style and wraps to two lines:
   - `IUBAT-International University of Business Agriculture`
   - `and Technology`
4. `Assignment On` is centered and bold.
5. The topic is bold and centered, with controlled wrapping across two lines.
6. Course code and course name are centered on separate lines.
7. `Submitted To` is underlined and bold.
8. Submitted-to details are centered in the following order:
   - Faculty name
   - Course designation
   - Department
   - `IUBAT`
9. `Submitted By` is underlined and bold.
10. Student details use a bordered two-column table:
   - Header: `Name`, `ID`
   - Name column is wider than the ID column
   - All table text is centered
   - The header row has a light gray background
11. Section and program share one centered line:
   - `Section: C | Program: BCSE`
12. Submission date is centered at the bottom.

The IUBAT logo is visible behind the form as a low-opacity watermark. The header and watermark should use the same crest/brand family rather than a generic university logo.

### Research and Asset Sources

- Official IUBAT website: https://iubat.edu/
- Official IUBAT logo page: https://iubat.edu/iubat-logo-load/
- Official IUBAT logo asset: https://iubat.edu/wp-content/uploads/2019/08/IUBAT-Logo-load.gif
- Existing IUBAT cover-page builder reference: https://github.com/pranto113015/IUBAT_CP_Builder
- Existing assignment PDF demo: https://github.com/pranto113015/IUBAT_CP_Builder/blob/main/assignment-cover/file/assign-demo-1.pdf
- Reference header logo asset: https://raw.githubusercontent.com/pranto113015/IUBAT_CP_Builder/main/img/head-logo.svg
- Reference watermark asset: https://raw.githubusercontent.com/pranto113015/IUBAT_CP_Builder/main/img/water-logo.png

The official and community sources are visual references only. The supplied PDF is the primary layout fixture for this project.
