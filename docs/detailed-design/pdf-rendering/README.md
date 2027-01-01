# PDF rendering and page-fit check

**Status:** Draft

Traces to: [overview §5](../../architecture/README.md#5-shared-capability-html--pdf),
RP1, RP2, RP7, RP9.

Three parts: the **sheet** layout that makes page fit measurable, the **fit
measurement** module that runs in both the browser and CI, and the **render
script** that writes PDFs after the build.

## 1. Why sheets

A browser paginates flowing content in its own way when printing, and the page
breaks cannot be measured from the page itself. Resume and portfolio instead
lay themselves out on explicit **sheets**: fixed boxes, each exactly one US
Letter page. What is on screen is what prints.

- Measuring becomes simple geometry on a fixed box, the same in every browser.
- The portfolio's two pages are two sheets, and I choose what goes on each.
- Solutions pages stay flowing articles; they have no page limit, so the
  browser's own pagination is fine there.

## 2. Sheet layout

```html
<div class="sheet-doc" data-fit="resume" data-max-sheets="1">
  <section class="sheet">             8.5in × 11in, padding = page margin
    <div class="sheet-body">…</div>   content; measured
  </section>
</div>
```

| Property | Value |
| :--- | :--- |
| Sheet size | `width: 8.5in; height: 11in` (CSS inches are exact at print). |
| Margins | Sheet padding, CSS variables `--sheet-margin-*`. Defaults from the Google Doc: see [pages §2.1](../resume-portfolio/pages.md#21-resume-format). |
| Font | **Arimo**, self-hosted (`@fontsource/arimo`). Arimo is a free font with exactly the same letter widths as Arial, so text wraps as it did in the Google Doc, and identically in every browser and on the CI server, none of which are guaranteed to have Arial installed. |
| Body text line height | CSS variable `--sheet-line` = `10pt × 1.15`. The "one line" in the gap rule. |
| Overflow | `.sheet` has `overflow: hidden` when printing (the check guarantees nothing is cut) and `overflow: visible` with a red tint below the margin on screen, so overflow is visible while editing. |
| Print | `break-after: page` on each sheet except the last; `@page { size: letter; margin: 0 }`. |
| Screen | Sheets are drawn as paper on a grey background, scaled with `transform: scale()` to fit narrow viewports. Measurement ignores the scale (§3). |

## 3. Fit measurement (`src/lib/fit/measure.ts`, new)

One pure function on the DOM, no dependencies:

```ts
type SheetFit = {
  index: number;
  contentHeight: number;    // px, bottom of last child − top of .sheet-body
  available: number;        // px, .sheet-body client height
  overflowLines: number;    // > 0 when content runs past the margin
  gapLines: number;         // > 0 when content ends short
};

type FitReport = {
  doc: string;              // data-fit value: "resume" | "portfolio" | …
  sheets: SheetFit[];
  ok: boolean;
  message: string;          // "1/1 page, fits" · "overflow: 2.0 lines on page 1" · "ends 3.5 lines short"
};

function measure(doc: HTMLElement): FitReport;
```

Rules (RP7), with *line* = computed `--sheet-line` in px:

| Check | Passes when |
| :--- | :--- |
| No overflow | every sheet: `overflowLines ≤ 0` |
| No gap | last sheet: `gapLines < 1` |
| Sheet count | `sheets.length ≤ data-max-sheets`; for the resume exactly 1 |
| Non-last sheets | also `gapLines < 1` (a half-empty page 1 with content on page 2 is a layout mistake) |

- Heights are read with `getBoundingClientRect()` divided by the sheet's
  current scale, so a scaled preview measures the same as print.
- Measured after `document.fonts.ready`, since a fallback font changes every
  line.
- Exposed on print pages as `window.__fit()` so the render script calls the
  exact same code.

### Two engines

I build resumes in Firefox; the PDF files are made by Chromium. Both load the
same Arimo font file, so line breaks almost always agree, but sub-pixel
differences can move a wrapped line. So:

- CI runs `measure()` in **headless Firefox and headless Chromium**, and a
  sheet document passes only if both pass. Firefox in CI is the same engine as
  my builder, so what the builder shows is what CI checks.
- The builder shows **"tight"** when `gapLines < 0.15` or overflow is within
  0.15 lines: close enough that Chromium could disagree.
- `npm run check:pages` runs the same two-engine check locally before I push.

## 4. Render script (`scripts/render-pdfs.mjs`, new)

Runs after `astro build`, as part of `npm run build`.

```
1. serve dist/ on a free localhost port   (astro preview)
2. fit check, for each sheet doc, in headless Firefox AND headless Chromium:
     goto URL, emulate print media → await fonts
     report = await page.evaluate(() => window.__fit())
3. PDFs, in headless Chromium, for each target:
     goto URL → await fonts, and MathJax if the page loads it
     page.pdf({ preferCSSPageSize: true, printBackground: true }) → dist/<path>
     sheet docs: PDF page count must equal sheet count (sanity check)
4. print a report table; exit 1 if any check failed in either engine
```

| Target | URL | Output | Fit check |
| :--- | :--- | :--- | :--- |
| Each resume | `/resume/` (embedded), `/resume/<id>/` | `dist/resume/pdf/<id>.pdf` | yes, max 1 sheet |
| Portfolio | `/resume/portfolio/` | `dist/resume/pdf/portfolio.pdf` | yes, max 2 sheets |
| Each solution (`pdf` not `false`) | `/solutions/…/` | `dist/solutions/…/solution.pdf` | no |

Targets are found from `dist/` plus the content collection ids, not a
hand-kept list.

| Option | Effect |
| :--- | :--- |
| `--only=sheets` | Resume and portfolio only; skip solutions. Used by `check:pages`. |
| `--report=json` | Machine-readable report (for the test in site-wide §7). |

### npm scripts

| Script | Runs |
| :--- | :--- |
| `build` | `astro build && node scripts/render-pdfs.mjs` |
| `build:site` | `astro build` only (fast, no Chromium) |
| `check:pages` | `astro build && node scripts/render-pdfs.mjs --only=sheets` |

First-time local setup adds `npx playwright install chromium firefox`. These
are Playwright's own copies, used only by the scripts; they do not touch the
Firefox I browse with.

## 5. Report output

```
doc         sheets  firefox                  chromium
embedded    1/1     ✗ ends 3.5 lines short   ✗ ends 3.6 lines short
robotics    1/1     ✓ gap 0.2 lines          ✓ gap 0.3 lines
portfolio   2/2     ✓ gap 0.4 lines          ✓ gap 0.5 lines
solutions   9 PDFs                           ✓
```

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-4 | Resume and portfolio use explicit Letter-sized sheets. | Fit becomes measurable and identical on screen, in the builder and in the PDF. |
| DD-5 | One `measure()` function, called by the builder and by the render script. | The builder and CI apply the same rule. |
| DD-6 | Playwright Chromium renders every PDF after the build. | Faithful MathJax and fonts; Playwright saves PDFs only from Chromium. |
| DD-7 | The fit check runs in headless Firefox and headless Chromium; both must pass. | Firefox matches my builder; Chromium matches the PDF. |
| DD-26 | Sheets use Arimo, a free font with Arial's letter widths. | Keeps the Google Doc's look and wrapping, identical on every machine. |
| DD-27 | A "tight" warning at 0.15 lines. | Catches likely engine disagreements while editing. |

## Open questions

None at the moment.
