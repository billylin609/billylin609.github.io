# Detailed design

**Status:** Draft

The *how* for each part: files, schemas, scripts, interfaces in code, and how
each piece is tested. Every document traces back to an architecture document;
decision ids (A1, RP6, …) refer to those.

| Document | Covers | Traces to |
| :--- | :--- | :--- |
| [`site-wide/`](site-wide/README.md) | Repo layout, section list, schema changes, print stylesheet, CI, tests | [architecture overview](../architecture/README.md) |
| [`pdf-rendering/`](pdf-rendering/README.md) | Sheets, fit measurement, PDF render script, page-limit check | [overview §5](../architecture/README.md#5-shared-capability-html--pdf), RP1, RP2, RP7 |
| [`resume-portfolio/data-model.md`](resume-portfolio/data-model.md) | Profile, entries, resumes, portfolio: files and schemas; migration | RP5, RP6, RP10 |
| [`resume-portfolio/pages.md`](resume-portfolio/pages.md) | `/resume`, `/resume/portfolio/`, the shared resume component | R1–R8 |
| [`resume-portfolio/tools.md`](resume-portfolio/tools.md) | Storage adapter, dev endpoint, tracker, resume builder, CSV | T1–T10, RP3, RP11–RP13 |
| [`development/`](development/README.md) | Blog authoring, `new:post` | D1–D4 |
| [`solutions/`](solutions/README.md) | Coursework migration, redirects, per-page PDF | S1–S5 |
| [`travel-gallery/`](travel-gallery/README.md) | Carry-over, photo preparation | TG1 |

## Build order

Each step leaves the site deployable.

| # | Step | Depends on |
| :--- | :--- | :--- |
| 1 | Site-wide: print stylesheet, test setup, private submodule wiring | - |
| 2 | Solutions: move coursework, redirects, section list | 1 |
| 3 | Resume data model + migration from `resume.json`; retire Google Doc sync | 1 |
| 4 | Resume component + `/resume` rebuilt on it | 3 |
| 5 | PDF rendering + fit check in CI (resume, portfolio, solutions) | 2, 4 |
| 6 | Portfolio document | 4, 5 |
| 7 | Storage adapter + dev endpoint | 1 |
| 8 | Tracker | 7 |
| 9 | Resume builder | 4, 5, 7 |
| 10 | Development: `new:post` | 1 |

## Conventions

- Same as [`docs/README.md`](../README.md): kebab-case names, a status line,
  **Decisions** and **Open questions** at the end of each document.
- Paths are from the repo root. "New" marks a file that does not exist yet.
- Detailed-design decision ids are prefixed `DD-`.
