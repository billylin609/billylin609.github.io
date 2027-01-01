# Solutions

**Status:** Draft

Worked solutions, written in markdown: the existing coursework (SYDE 572
assignments 1–5) plus any other problems I want to post. Every page can be
downloaded as a PDF.

## Requirements

| # | Requirement |
| :--- | :--- |
| S1 | Combines the current Coursework section and Problem Solutions into one section. |
| S2 | Every solution is a markdown file with math, figures, code and tables, as today. |
| S3 | Every solution page has a **Download PDF** option. |
| S4 | The PDF keeps the math, figures and equation numbering of the web page. |
| S5 | Existing `/coursework/...` links keep working. |

## Structure

```
src/content/solutions/
  courses/<course>/<assignment>/index.md      ← moved from src/content/coursework/
  <other-topic>/<problem>/index.md            ← new, non-course solutions
```

Listings group by `group` (e.g. "SYDE 572"), so courses and other topics sit
under their own headings on `/solutions`.

## PDF export

Uses the shared HTML → PDF capability
([overview §5](../README.md#5-shared-capability-html--pdf)):

```
index.md ─▶ astro build ─▶ /solutions/.../index.html ─▶ headless Chromium ─▶ .../solution.pdf
```

- Rendered from the built page so MathJax output and figures match exactly.
- No page limit here, unlike the resume.
- The print stylesheet hides navigation and adds a header (title, author,
  date, source URL).

## Interfaces

| Interface | Contract |
| :--- | :--- |
| Solution → site | Shared schema, `category: Solutions`. |
| Page → PDF | One PDF per page, served beside the page as a static file. |
| Old URL → new URL | Redirect `/coursework/<path>` → `/solutions/courses/<path>` (Astro `redirects`). |
| Submodules | `assignment5/simple_rl` is a git submodule; it moves with its folder. |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| SO1 | Coursework merges into Solutions. | Same kind of content, same needs. |
| SO2 | PDFs come from the rendered HTML, not a separate LaTeX pipeline. | One source, and the PDF matches the page. |
| SO3 | Coursework sits in its own `courses/` subfolder, apart from other solutions. | Your answer: course work is different from a solution to a problem. |
| SO5 | PDFs include code blocks and math (LaTeX rendered by MathJax), like the page. | Your answer. |
| SO4 | Every solution gets a PDF by default; a page can opt out with `pdf: false`. | S3 asks for every page; the opt-out covers one slow page. |

## Open questions

None at the moment.
