# Resume & portfolio pages

**Status:** Draft

Traces to: R1–R8, RP16–RP22, A.3–A.5 of the architecture doc.

## 1. Two layouts from one resolved resume

A Letter sheet is unreadable on a phone (R1), and a responsive web layout does
not fit a fixed page (R3). So `/resume` carries **both layouts of the same
resolved data** on the same page:

| Layout | Shown | Built by |
| :--- | :--- | :--- |
| **Web** | On screen (default). Responsive, as the current page. | `ResumeWeb.astro` (the current markup, fed by `resolveResume`) |
| **Paper** | Only when printing and for the PDF; hidden on screen (RP22). | `ResumeDocument` (Preact), inside a sheet |

Both read the same `ResolvedResume`, so their text cannot differ. Only the
paper layout is measured and turned into the PDF.

## 2. `ResumeDocument` (`src/components/resume/ResumeDocument.tsx`, new)

```tsx
<ResumeDocument resume={resolved} />      // renders .sheet-doc > .sheet > .sheet-body
```

- **Preact**, so the same component renders to static HTML at build (Astro
  renders it with no client JS on `/resume`) and runs live in the resume
  builder. One renderer for every resume and its PDF.
- Props are plain data (`ResolvedResume`), with no data loading inside, so it
  works the same at build and in the browser.
- Text is real text (no images, no table-based columns), so the PDF stays
  readable by applicant tracking systems.

New dependencies: `preact`, `@astrojs/preact`, `@fontsource/arimo`.

### 2.1 Resume format

Taken from the current Google Doc (DOCX export: page setup, styles and
paragraph spacing), so the new resume looks like the old one.

```
Yuchen Lin                                      <phone> · y29lin@uwaterloo.ca
                                                             GitHub   LinkedIn
Work Experience
────────────────────────────────────────────────────────────────────────────────
Embedded Security Engineer - ETAS - Waterloo, ON                 May 2026 - Sep 2026
 ● Refactored two blocking functions into a producer–consumer model, …
 ● Prototyped an encrypted image packaging pipeline, using tiarmhex to split ELFs
   into memory sections and …
Skills
────────────────────────────────────────────────────────────────────────────────
Software:   C/C++, Python, …
```

| Element | Value |
| :--- | :--- |
| Page | US Letter, portrait |
| Margins | top 0.40 in · right 0.50 in · bottom 0.30 in · left 0.40 in (as in the doc) |
| Font | Arimo (Arial widths) everywhere; black text |
| Name | 26 pt, regular, left |
| Contact block | Right-aligned beside the name, 14 pt. Line 1: phone · email. Line 2: GitHub, LinkedIn as underlined links. |
| Section heading | 13 pt regular, single line spacing, 6 pt above; a **grey rule** (0.75 pt, `#9e9e9e`) the full text width right below it |
| Entry heading | 10 pt, 1.15 spacing: **Role** in bold, then an optional regular qualifier ("(Media Systems)"), ` - ` organisation (underlined link when it has one) ` - ` location; dates right-aligned on the same line |
| Bullets | 10 pt, 1.15 line spacing, `●` bullet; text indented 0.20 in, bullet hanging 0.125 in; wrapped lines align with the text |
| Between entries | 6 pt |
| Skills | Bold label in a 0.9 in column (`Software:`), then the items comma-separated, 10 pt |
| Variables a resume can adjust (`style`) | base size 9.5–10.5 pt, line spacing 1.10–1.20, entry gap 3–8 pt. These are the levers for filling the last line exactly. |

## 3. `/resume` (`src/pages/resume/index.astro`, rebuilt)

```
hero           name, headline, contact              (from profile)
selector       [Embedded] [Robotics] [QA] …             (embedded first)
actions        [Download PDF ↓]  [Portfolio PDF ↓]
web layout     the resume's sections, in its order      (screen)
paper layout   <ResumeDocument>                         (print and PDF only)
portfolio grid links to each project page (as today) + link to /resume/portfolio/
```

| Element | Detail |
| :--- | :--- |
| Routes | `/resume/` shows `embedded` (RP27). Every other resume gets its own page, `/resume/<id>/` (e.g. `/resume/robotics/`), from `src/pages/resume/[id].astro`, with the same layout. Project pages already live under `/resume/<project>/`, so the build fails if a resume id matches a project folder. |
| Selector | A row of links, one per resume, ordered by `order`; the current one is highlighted. Plain links, so it works without JS and each version has a shareable URL. |
| Download PDF | `<a href="/resume/pdf/<id>.pdf" download="Yuchen-Lin-Resume-<Label>.pdf">` for the resume being viewed; static files made by the render script. |
| Headline | From the resume (or the profile). The profile headline leads with embedded software development (RP27). |
| Paper layout | `display: none` on screen, shown by the print stylesheet. Printing the page from the browser gives the same result as the PDF file. |
| Fit badge | In dev (`import.meta.env.DEV`) a small badge shows the `measure()` result ("1/1 page · ends 0.4 lines short"), measured on the hidden sheet. Hidden on the live site. For visual fitting, use the resume builder. |
| Google Docs buttons | Removed (RP5). |

## 4. `/resume/portfolio/` (`src/pages/resume/portfolio.astro`, new)

Renders `PortfolioDocument` (Preact) from the public portfolio
([data-model §6](data-model.md#6-portfolio)): one `.sheet` per page,
`data-max-sheets="2"`. On screen: paper view with a `Download PDF` button
(`/resume/pdf/portfolio.pdf`).

### 4.1 Portfolio format

As in the Google Doc's pages 2–3:

```
Yuchen Lin                                      <phone> · y29lin@uwaterloo.ca
                                                             GitHub   LinkedIn
Hack the North 2025 - QNX Mobility
────────────────────────────────────────────────────────────────────────────────
┌──────────────────────┐┌───────────────────────────────────────┐
│      picture 1       ││              picture 2                │  same height
└──────────────────────┘└───────────────────────────────────────┘
 ● Prototyped a swerve drive in 36 hours and won the QNX hardware prize …
 ● Integrated coaxial swerve modules with swervepy for inverse kinematics control.

UWRT Drivetrain System - Drivetrain github
────────────────────────────────────────────────────────────────────────────────
 …
```

| Element | Value |
| :--- | :--- |
| Page, margins, font | As the resume (§2.1) |
| Header | The resume's name + contact block, repeated on every sheet |
| Project heading | 14 pt bold: project name, then ` - ` and an underlined link (e.g. "QNX Mobility", "Drivetrain github") when the project has one; grey rule below, as the resume's sections |
| Pictures | Exactly two per project, side by side, filling the text width, **same height**; each keeps its aspect ratio, so widths split naturally (as in the doc). If the two ratios would overflow the width, both are cropped to fill, around a focus point set per picture. |
| Picture height | Default 3.0 in, adjustable per project from 2.0 to 3.4 in. **The main lever for filling a sheet exactly.** |
| Bullets | 11 pt, 1.15 spacing, same bullet style as the resume; links inside bullets allowed and underlined (e.g. "swervepy", "Gazebo") |
| Projects per sheet | Whatever fits; the doc has two per sheet |
| Links | Stay clickable in the PDF |

## 5. Test plan

| Check | Where |
| :--- | :--- |
| Every resume and the portfolio resolve with no errors | build (collections + resolve functions) |
| **Every** resume: 1 sheet, no overflow, gap < 1 line | render script, Firefox + Chromium |
| Portfolio: ≤ 2 sheets, no overflow, last-sheet gap < 1 line | render script, Firefox + Chromium |
| PDF page count equals sheet count | render script |
| Web and paper layouts contain the same bullet texts | unit test on the two renderers' text output |
| Format values match §2.1 (font sizes, margins) | visual comparison once against the Google Doc PDF |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-13 | `/resume` has a responsive web layout for screens and a sheet layout for print, from the same data. | A phone needs reflowing text; a page needs a fixed sheet. |
| DD-32 | The paper layout is print-only; the screen shows the web layout and a PDF link. | Your answer (RP22). |
| DD-14 | The sheet renderers are Preact components. | The same component renders at build and live in the builder. |
| DD-28 | Format values copied from the Google Doc (§2.1, §4.1). | Keep the resume as it looks today. |
| DD-29 | Picture height per project is the fill lever for the portfolio. | A smooth adjustment, instead of rewriting bullets to fill a page. |

## Open questions

None at the moment.
