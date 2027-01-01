# Solutions: detailed design

**Status:** Draft

Traces to: [architecture/solutions](../../architecture/solutions/README.md), S1–S5, SO1, SO2.

## 1. Migration of Coursework

| Step | Command / change |
| :--- | :--- |
| Move the folder | `git mv src/content/coursework/syde572 src/content/solutions/courses/syde572`. `git mv` also updates the `simple_rl` submodule path in `.gitmodules`. |
| Front matter | `category: "Course"` → `"Solutions"` in every moved `index.md`; `group: "SYDE 572"` kept. |
| Section list | `coursework` removed from `sections.ts`; `src/pages/coursework/` deleted (site-wide §2). |
| Relative links | Figures are relative to their page and move with it. Any link between pages written as `/coursework/…` is rewritten; a build check greps for it. |
| Redirects | §2. |

## 2. Redirects (S5)

Astro's `redirects` option, computed in `astro.config.mjs` from the moved
folders so no list is kept by hand:

```js
// every src/content/solutions/courses/**/index.md → one redirect
'/coursework/syde572/assignment1/' → '/solutions/courses/syde572/assignment1/'
'/coursework/'                     → '/solutions/'
```

In static output each redirect is a small HTML page with a `meta refresh` and
a canonical link, which GitHub Pages serves as-is.

## 3. PDF per page (S3, S4)

| Piece | Detail |
| :--- | :--- |
| Rendering | `render-pdfs.mjs` ([pdf-rendering §4](../pdf-rendering/README.md#4-render-script-scriptsrender-pdfsmjs-new)) prints each solutions page with the flowing-article print stylesheet (site-wide §4), after MathJax finishes (`MathJax.startup.promise`). |
| Output | `dist/solutions/<path>/solution.pdf`, next to the page. |
| Download link | In the page header of `[...id].astro`, for entries in `solutions/` with `pdf !== false`: `<a href="solution.pdf" download="<course>-<item>.pdf">Download PDF</a>`. |
| Print header | Title, author, date and the page URL at the top; page numbers at the bottom (`@page` margin boxes are not supported by Chromium, so numbers come from Playwright's `footerTemplate`). |
| Equation numbers | Manual `\tag`s render identically because it is the same MathJax output. |
| Code and math | Both kept in the PDF (SO5). Code blocks print with the light Shiki theme, wrap long lines instead of scrolling, and avoid page breaks inside short blocks. Math is MathJax's rendered output, so it prints as on the page. |
| Opt-out | `pdf: false` in the front matter skips one page (e.g. a very long one that slows the build). |

## 4. Listing

`/solutions` keeps using `SectionIndex.astro`, grouped by `group`:

```
[01] SYDE 572          5 entries
[02] <other topic>     …
```

Groups keep the order of their newest entry. Non-course solutions set their own
`group` (e.g. "LeetCode", "Control theory").

## 5. Test plan

| Check | Where |
| :--- | :--- |
| Every old `/coursework/...` URL redirects | `dist/` test |
| Every solutions page with `pdf !== false` has `solution.pdf` | `dist/` test |
| No `/coursework/` links left in content | build check |
| MathJax has rendered before the PDF is made (no raw `\(` in the PDF text) | render script, text extraction on one sample |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-21 | Redirects generated from the folder tree. | No list to forget to update. |
| DD-22 | PDFs named `solution.pdf` on the server, with a descriptive `download` name. | Stable URL; a useful file name when saved. |

## Open questions

None at the moment.
