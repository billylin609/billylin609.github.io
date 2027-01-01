# Architecture overview

**Status:** Draft

The site-wide view: what the system is, what it is built with, how it is
deployed, and the rules every section follows. Each section has its own
folder for its interfaces and decisions:

| Section | Document | One line |
| :--- | :--- | :--- |
| Resume & Portfolio | [`resume-portfolio/`](resume-portfolio/README.md) | Resumes composed from an entry library, page-limited with PDF export, plus an application tracker and resume builder. |
| Travel + Gallery | [`travel-gallery/`](travel-gallery/README.md) | Places visited and preview photographs, full albums linked out. |
| Development | [`development/`](development/README.md) | Markdown blog posts, added by dropping in a file. |
| Solutions | [`solutions/`](solutions/README.md) | Course and other worked solutions in markdown, each downloadable as a PDF. |

## 1. System context

```
  author (me)                                        visitors
     │                                                   ▲
     │ edit markdown / data, git push                    │ HTTPS
     ▼                                                   │
  ┌─────────────┐  push to main  ┌───────────────┐    ┌──┴───────────┐
  │ repo        │ ─────────────▶ │ GitHub Actions│──▶ │ GitHub Pages │
  └─────────────┘                │ build + check │    │ pages + tools│
                                 └───────────────┘    └──────┬───────┘
                                                             │
  repo on my disk                                            │ tools
  └─ private/  ──submodule──▶  private GitHub repo           ▼
     applications.csv, tracker settings    ◀── saved by ── tracker
     (never checked out by CI)                  (how: resume-portfolio §B.2)
```

Everything is on the site; only personal data is local:

- **Site** - static HTML built from the repo and served by GitHub Pages,
  including the application tools (tracker, resume builder). No server, no
  database, no runtime secrets.
- **Personal data** - application progress and the companies applied to.
  All resumes are public. Kept in a private GitHub repo, checked out as the
  submodule `private/`. It is never in the public repo's files and never in
  `dist/`.

## 2. Technology stack

| Concern | Choice | Notes |
| :--- | :--- | :--- |
| Site framework | [Astro 7](https://astro.build), static output | Content collections, zero JS by default. Needs Node ≥ 22.12. |
| Theme | Runlog Lite (MIT, see `THEME-LICENSE.md`) | Modified in place under `src/components`, `src/layouts`, `src/styles`. |
| Styling | Tailwind CSS 4 | Via `@tailwindcss/vite`. |
| Content | Markdown in one content collection | Schema in `src/content.config.ts`; `src/content/<section>/<path>/index.md`. |
| Math | `remark-math` + MathJax 4 (in browser) | See README "Math syntax". |
| Code highlighting | Shiki, light + dark themes | Build time. |
| Images | `astro:assets` → WebP at build | Figures live beside their page. |
| Figure scripts | Python ≥ 3.12 via `uv` | numpy, matplotlib; run by hand, not in CI. |
| Hosting | GitHub Pages | `https://billylin609.github.io` |
| CI/CD | GitHub Actions (`.github/workflows/publish.yml`) | Build on push to `main`, then deploy. |
| Personal data | Private GitHub repo as submodule `private/` | Read and written by the tools through a storage adapter; see resume-portfolio §B.2. |
| PDF rendering | Headless Chromium via Playwright, in CI only | Makes the PDF files. Fit is also checked in headless Firefox. See §5. |

## 3. Site map

Current (five sections) → proposed (four sections):

| Today | Proposed | Change |
| :--- | :--- | :--- |
| Resume & Portfolio `/resume` | Resume & Portfolio `/resume` | Redesigned: main (embedded) resume from the entry library, page limits enforced, Google Doc retired. |
| Development Blog `/blog` | Development `/blog` | Kept; authoring made easier. |
| Travel + Gallery `/travel` | Travel + Gallery `/travel` | Kept. |
| Coursework `/coursework` | *merged into Solutions* | Existing pages move; old URLs redirect. |
| Problem Solutions `/solutions` | Solutions `/solutions` | Absorbs coursework; PDF per page. |

`src/data/sections.ts` stays the single source of truth for the section list.

## 4. Cross-cutting rules

1. **Markdown is the authoring format.** Every page a visitor reads, other than
   landing pages, is a markdown file in `src/content/`. Adding a page never
   requires touching code.
2. **The schema is strict.** Front matter is validated at build; a bad value
   fails the build rather than hiding a page.
3. **The build is the gate.** Anything that must hold - schema validity, page
   limits, PDFs generating - is checked in `npm run build` (or a step next to
   it in CI), so a push that breaks a rule never deploys.
4. **Personal data stays private.** It lives only in the private data repo
   (`private/` submodule). The public build never reads it, CI never checks it
   out, and the site works without it.
5. **One print stylesheet.** Pages that export to PDF share one set of print
   rules (page size, margins, fonts), so the web view and the PDF come from the
   same HTML.

## 5. Shared capability: HTML → PDF

Both Resume & Portfolio and Solutions need "download as PDF", and the resume
needs page counting. One capability serves both:

- **Input:** a built page URL plus a page profile (size, margins).
- **Output:** a PDF file and its page count.
- **Where it runs:** after `astro build`, against `dist/`, in CI and locally.
  The PDFs are written into `dist/` next to their pages, so the download link
  is a plain static file.
- **Why a browser:** MathJax and web fonts render in the browser, so only a
  real browser produces a faithful PDF.
- **What "headless" means:** a browser with no window, driven by a script.
  It runs only on GitHub's build server (and in `npm run build` locally). I
  never open it, and visitors never see it; everyone uses their own browser.
- **Which engines:** Chromium makes the PDF files, because it is the only
  engine the automation tool (Playwright) can save PDFs from. The fit check
  runs in **both** headless Chromium and headless Firefox: Chromium because it
  makes the PDF, Firefox because it is the browser I build resumes in. A
  resume passes only if both agree.

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| A1 | Stay on Astro static output and GitHub Pages. | Already in place, free, no server to maintain. |
| A2 | Tools are public pages on the site; personal data lives in a private repo mounted as a submodule. | Tools are usable anywhere; application data is personal. |
| A6 | Firefox is a supported browser for every page and tool. | It is the main browser in use. |
| A3 | Merge Coursework into Solutions. | Both are worked solutions in markdown with the same needs (math, figures, PDF). |
| A4 | Every PDF uses US Letter. | North American employers expect it. |
| A5 | The resume's only source is the repo; the Google Doc is retired. | See [resume-portfolio RP5](resume-portfolio/README.md#decisions). |
| A8 | Keep the Runlog Lite look. | Already in place, our own code (MIT, copied in, no package to update); the resume sheets style themselves. |
| A7 | PDFs are made at build time by headless Chromium; the fit check runs in headless Chromium and headless Firefox. Nothing for me or visitors to install. | A checked, consistent file to download, and the check matches my browser. |

## Open questions

None at the moment.
