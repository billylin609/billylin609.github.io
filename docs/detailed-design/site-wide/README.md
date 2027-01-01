# Site-wide

**Status:** Draft

Changes that touch the whole site: the repo layout after the redesign, the
section list, the front-matter schema, the shared print stylesheet, the private
submodule, CI and tests.

## 1. Repo layout after the redesign

```
astro.config.mjs                 + redirects (solutions), + tools-storage integration
src/
  content.config.ts              schema changes (§3) + resume collections (data-model.md)
  content/
    blog/<slug>/index.md
    travel/<place>/index.md
    resume/<project>/index.md    portfolio project pages (unchanged)
    solutions/courses/<course>/<item>/index.md     ← moved from content/coursework/ (SO3)
    solutions/<topic>/<item>/index.md
  data/
    sections.ts                  four sections (§2)
    resume/                      NEW: profile, entries, skills, public resumes, portfolio
    resume.json                  REMOVED (migrated, data-model.md §6)
  lib/                           NEW: code shared by pages, tools and scripts
    resume/                      schema, resolve, format
    fit/                         sheet measurement (pdf-rendering §3)
    storage/                     storage adapter (tools.md §2)
    csv/                         CSV parse/serialize (tools.md §4)
  components/resume/             NEW: ResumeDocument, PortfolioDocument (Preact)
  integrations/tools-storage.mjs NEW: dev-only save endpoint (tools.md §3)
  pages/
    resume/index.astro           rebuilt
    resume/[id].astro            NEW: every other resume at /resume/<id>/
    resume/portfolio.astro       NEW
    tools/tracker.astro          NEW
    tools/resume-builder.astro   NEW
    coursework/                  REMOVED (redirects)
  styles/print.css               NEW (§4)
scripts/
  render-pdfs.mjs                NEW (pdf-rendering §4)
  new-post.mjs                   NEW (development)
  migrate-resume.mjs             NEW, run once, then deleted
  sync-resume.mjs                REMOVED (RP5)
private/                         NEW: submodule → private data repo (RP11)
tests/                           NEW (§7)
```

## 2. Section list

`src/data/sections.ts` goes from five entries to four. `coursework` is removed
and `solutions` takes over its lede:

| slug | label | category |
| :--- | :--- | :--- |
| `resume` | Resume & Portfolio | `Resume` |
| `blog` | Development | `Develop` |
| `travel` | Travel + Gallery | `Travel` |
| `solutions` | Solutions | `Solutions` |

Everything driven by `sections.ts` (header, mobile menu, footer, homepage
cards, `llms.txt`) follows automatically. `src/pages/coursework/` is deleted.

**Footer link to the tools (RP24):** `Footer.astro` gets a small "Tools" group
with links to `/tools/tracker/` and `/tools/resume-builder/`. They are not in
the top bar.

## 3. Front-matter schema changes (`src/content.config.ts`)

| Field | Change | Why |
| :--- | :--- | :--- |
| `category` | Enum loses `Course` (it comes from `sections.ts`). Coursework pages change to `Solutions`. | S1 |
| `summary` | May be empty only when `draft: true`. | Lets `new:post` scaffold a draft (development §2) |
| `pdf` | New, optional boolean, default `true` for `solutions`, ignored elsewhere. | Lets one heavy page opt out of PDF (solutions §3) |

`[...id].astro` picks the JSON-LD type by `category === 'Course'`; that
becomes "id starts with `solutions/courses/`".

## 4. Print stylesheet (`src/styles/print.css`, new)

One file, imported by `Base.astro`, used by every page that prints (rule 5 in
the overview). Two kinds of printed page:

| Kind | Used by | Rules |
| :--- | :--- | :--- |
| **Sheet documents** | resume, portfolio, builder | `@page { size: letter; margin: 0 }`. Content sits in `.sheet` elements that are exactly 8.5 × 11 in with their own padding as margins, one per page (pdf-rendering §2). |
| **Flowing articles** | solutions (and any article printed by hand) | `@page { size: letter; margin: 0.75in }`. Header, footer, TOC, theme switcher hidden; title block kept; links print their URL after the text; figures and code blocks `break-inside: avoid`; a footer line with the page's source URL. |

Both force the light theme when printing (`:root` colours), so a reader in dark
mode still gets a white PDF.

## 5. Private submodule

```bash
git submodule add -b main git@github.com:billylin609/<private-repo>.git private
```

- `.gitmodules` gets the entry (its URL is public; the contents are not).
- The publish workflow keeps `actions/checkout` without `submodules:` so
  neither `private/` nor `simple_rl` is fetched. This is already the case
  today.
- Nothing in `src/` imports from `private/`. Only the dev endpoint reads it at
  runtime. A test (§7) greps the built `dist/` for any `private/` path.
- The site works with `private/` absent or empty. The tools show an empty
  state.

## 6. CI (`.github/workflows/publish.yml`)

```
npm ci
npx playwright install --with-deps chromium firefox   NEW (cached by version)
npm run build            astro build + render-pdfs (PDFs + fit check)
npm test                 NEW
upload dist/ → deploy    only if everything above passed
```

A failing fit check or test stops before upload, so the live site keeps the
last good version (RP2).

## 7. Tests

| Tool | Scope |
| :--- | :--- |
| Vitest (new dev dependency; runs on Astro's Vite config via `getViteConfig`) | Unit tests for `src/lib/**`: CSV round-trips, resume resolution and id checks, date formatting, storage path allowlist. |
| `render-pdfs.mjs` | End-to-end page checks (pdf-rendering §5). |
| Build assertions (`tests/dist.test.ts`) | `dist/` contains no `private/` paths, no `/__tools/` endpoint code, every solutions PDF exists, every redirect resolves. |

`npm test` runs Vitest. `npm run check` (astro check) stays as it is.

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-1 | Shared code lives in `src/lib/` as plain TypeScript, importable by pages, tools, scripts and tests. | One implementation of the schema, CSV and fit logic. |
| DD-2 | Vitest for unit tests. | Reuses Astro's Vite config; no second toolchain. |
| DD-35 | Keep the Runlog Lite look for the site pages. Resume and portfolio sheets have their own print styles (Arimo, Google Doc format). | Already in place and it is our own code, not a dependency; replacing it means rebuilding every page for no new feature. |
| DD-3 | Printing always uses the light theme. | PDFs must not depend on the reader's theme. |
| DD-34 | New dependencies: `preact`, `@astrojs/preact`, `@fontsource/arimo`, `yaml`; dev: `playwright`, `vitest`. | Listed in one place so the dependency cost is visible. |

## Open questions

None at the moment.
