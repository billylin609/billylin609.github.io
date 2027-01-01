# Application tools: tracker and resume builder

**Status:** Draft

Traces to: T1–T10, RP3, RP4, RP11–RP13.

## 1. Pages and modes

| Page | URL |
| :--- | :--- |
| Tracker | `/tools/tracker/` |
| Resume builder | `/tools/resume-builder/?resume=<id>` |

Both are Astro pages hosting a Preact island (`client:only="preact"`). Each
runs in one of two modes, detected on load:

| Mode | When | Behaviour |
| :--- | :--- | :--- |
| **Local** | Served by `npm run dev` on localhost, and `GET /__tools/fs?ping` answers | Full read/write through the storage adapter. |
| **Live site** | Anywhere else (the ping returns 404) | Tracker: empty state, "Run `npm run dev` and open localhost:4321/tools/tracker to use your data." Builder: compose and print from the public entries, no saving. |

## 2. Storage adapter (`src/lib/storage/`, new)

The only way the tools touch files.

```ts
interface Storage {
  readonly writable: boolean;
  list(dir: string): Promise<string[]>;                        // file names in dir
  read(path: string): Promise<{ text: string; etag: string } | null>;   // null = missing
  write(path: string, text: string, etag: string | null): Promise<{ etag: string }>;
}
// etag null = create; throws ConflictError if the file changed since it was read
```

| Implementation | Used in |
| :--- | :--- |
| `DevServerStorage` | Local mode: calls `/__tools/fs`. |
| `BundledStorage` | Live site: read-only, serves the public entries/resumes built into the page; `writable = false`. |
| `MemoryStorage` | Unit tests. |
| *`GitHubStorage`* | Not built now. Option B in the architecture doc; adding it needs no tool changes. |

Paths are always repo-relative with forward slashes, e.g.
`private/applications.csv`.

## 3. Dev-only save endpoint (`src/integrations/tools-storage.mjs`, new)

An Astro integration using the `astro:server:setup` hook, which **only runs
under `astro dev`**. It adds a middleware to the dev server; nothing of it
exists in `astro build` output (checked by the `dist/` test, site-wide §7).

| Request | Response |
| :--- | :--- |
| `GET /__tools/fs?ping` | `200 {"ok":true}` |
| `GET /__tools/fs?list=<dir>` | `200 ["a.json", …]` (files only) |
| `GET /__tools/fs?path=<file>` | `200` body = file text, header `ETag`; `404` if missing |
| `PUT /__tools/fs?path=<file>` (body = text, header `If-Match: <etag>` or `If-None-Match: *` to create) | `200` new `ETag`; `409` if the file changed; `422` if a `.json` body does not parse |

**Guards:**

| Risk | Guard |
| :--- | :--- |
| Writing outside the data | Path resolved and checked against an allowlist: `private/**` and `src/data/resume/**`. `..`, absolute paths and symlinks out of the allowlist give `403`. |
| Another website in the browser posting to `localhost:4321` | Requests must carry `X-Tools: 1`, which forces a CORS preflight the endpoint never approves, and their `Origin` must equal the dev server's origin. |
| Dev server exposed with `--host` | Requests whose `Host` is not `localhost`/`127.0.0.1` get `403`. |
| Half-written file on crash | Write to `<file>.tmp`, then `rename` (atomic on the same disk). |
| Lost update (the file was changed elsewhere, e.g. `git pull`, or another tab) | ETag = hash of the file content; a `PUT` with a stale `If-Match` gets `409`, and the tool reloads and tells me. |

Apart from the commit action below, the endpoint never runs git.

**Commit (RP23):**

| Request | Response |
| :--- | :--- |
| `GET /__tools/git/status` | `200 {"changed": ["applications.csv", …], "ahead": 2}` for `private/` |
| `POST /__tools/git/commit` (body `{"message": "…", "push": true}`) | Runs `git add -A`, `git commit -m <message>` and, if asked, `git push`, **inside `private/` only**. `200 {"commit": "<sha>", "pushed": true}`; `409` if there is nothing to commit; `502` with git's message if the push fails. |

- Commands are fixed and run with `execFile` (no shell), so the message cannot
  inject commands. Same guards as the file endpoint.
- It never touches the public repo; committing the public repo (e.g. after
  saving a resume or an entry) stays in the editor.

## 4. CSV format (`private/applications.csv`; code in `src/lib/csv/`)

| Rule | Value |
| :--- | :--- |
| Dialect | RFC 4180: comma-separated, `"` quoting, `""` escapes; fields quoted only when needed. |
| Encoding | UTF-8, no BOM, LF line endings, trailing newline. |
| Header | Required first row. Column order as below. |
| Unknown columns | Preserved on write, in their position, so a column I add by hand is never lost. |
| Dates | `YYYY-MM-DD` in my **local** time zone, so "today" matches my calendar, not UTC. |
| Empty file / missing file | Created with just the header on first save. |

| Column | Rule |
| :--- | :--- |
| `id` | `YYYY-NNN`, next number in the current year. Never reused. |
| `company`, `position` | Required. |
| `direction` | One of `tracker.json → directions`. |
| `role_type` | One of `tracker.json → roleTypes`. |
| `link` | http(s) URL or empty. |
| `status` | `to-apply` \| `applied` \| `interview` \| `offer` \| `rejected`. |
| `applied_on` | Set automatically to today when status first changes to `applied`; editable. |
| `resume` | A resume id (public or private), or empty. |
| `contact` | Contact person, free text. |
| `notes` | Free text, may contain commas and newlines (quoted). |

Parser and serializer are small hand-written functions (~60 lines) with
round-trip tests, rather than a dependency.

`private/tracker.json`:

```json
{
  "directions": ["embedded", "robotics", "automation", "computer-vision"],
  "roleTypes": ["developer", "qa"]
}
```

## 5. Tracker (`/tools/tracker/`)

```
┌────────────────────────────────────────────────────────────────────┐
│ Applied total 48   Today 3   To apply 12   Interview 2   Offer 0   │  counters
│ by direction: embedded 20 · robotics 14 · automation 8 · cv 6      │
├────────────────────────────────────────────────────────────────────┤
│ direction: [all] embedded robotics automation cv                   │  filters
│ role: [all] developer qa     status: [all] to-apply applied …      │
│ search: ______        [+ Add job]                                  │
├──────────┬──────────────┬───────────┬──────────┬────────┬──────────┤
│ company  │ position     │ direction │ status ▾ │ applied│ resume ▾ │  table
│ ETAS     │ Embedded SW  │ embedded  │ applied  │ 01-04  │ embedded │  (inline edit)
├──────────┴──────────────┴───────────┴──────────┴────────┴──────────┤
│ Copy panel (for the selected row's resume: "embedded")            │
│  Profile:  [Name] [Phone] [Email] [GitHub] [LinkedIn]              │
│  Work Experience                                                   │
│   ETAS       [Title] [Company] [Location] [Start] [End] [Body]     │
│   Motorola   [Title] [Company] [Location] [Start] [End] [Body]     │
│  Personal Projects …   Education …   Skills [Body]                 │
└────────────────────────────────────────────────────────────────────┘
```

| Behaviour | Detail |
| :--- | :--- |
| Counters (T4) | Computed from the rows: *applied total* = rows with `applied_on`; *today* = `applied_on` equals today's local date; one count per status and per direction. They update on every change. |
| Filters (T5) | Direction, role type and status chips, text search over company/position/notes. Filter state is kept in the URL query, so a view can be bookmarked. |
| Editing (T7) | Inline cells. Each change is saved 300 ms after the last keystroke (debounced): the whole CSV is serialized and written with the last ETag. A status dot shows `saved` / `saving` / `conflict`. |
| Add job | Form row: company, position, direction, link; status `to-apply`. |
| Delete | With a confirm; the row is removed from the file (git history in the private repo keeps it). |
| Copy panel (T6) | Every section of the row's resume, one line per experience, project or school, with a button per field (§5.1). Click → `navigator.clipboard.writeText` → "copied" flash on the button. The same panel is also a tab in the resume builder. |
| Resume link (T9) | The `resume` cell is a dropdown of every resume id; an "open" link goes to the builder with it. |
| Commit | A **Commit** button in the header, with a count of uncommitted changes in `private/`. It opens a small box with a suggested message ("tracker: 3 applications updated, 2027-01-04") and a "push too" checkbox (on by default). |

### 5.1 Copy fields

Application forms (Workday, Greenhouse, Lever, …) ask for each job as separate
plain-text boxes. Every field is copied as **plain text**: no bold, links
reduced to their text.

| Button | Copies | Example |
| :--- | :--- | :--- |
| Title | role, plus its qualifier if any | `Firmware Engineering Intern (Media Systems)` |
| Company | organisation | `Ford Motor Company` |
| Location | location | `Ottawa, ON` |
| Start | start date in the chosen date format | `01/2023` |
| End | end date, or `Present` | `04/2023` |
| Dates | both, as printed on the resume | `Jan 2023 - Apr 2023` |
| Body | the bullets **this resume** uses for the entry, one per line, each starting with `• ` | `• Developed 17 C unit tests, …`<br>`• Implemented an Arduino …` |

- **Date format** is a setting in the panel, `MM/YYYY` (default), `Mon YYYY` or
  `YYYY-MM`, because forms differ. It is remembered in `localStorage`.
- **Bullet character** is a setting: `• `, `- ` or none.
- For education, Title is the degree and Company is the school.
- Skills has a single Body button: one line per group, `Software: C/C++, …`.

## 6. Resume builder (`/tools/resume-builder/`)

```
┌ resume: [embedded ▾] [New] [Duplicate] [Rename]      ● unsaved  [Save] [Print / PDF] ┐
├───────────────┬──────────────────────────────┬─────────────────────────────────────────┤
│ Entries       │ ETAS · Embedded Security Eng │  ┌───────────────┐                       │
│  Experience   │  [x] producer-consumer  ↑↓ … │  │               │  live preview:        │
│   • ETAS ◀    │  [ ] encrypted-image    ↑↓   │  │ ResumeDocument│  <ResumeDocument>     │
│   • QNX       │  [x] validated-…        ↑↓   │  │  (sheet)      │  scaled to fit        │
│  Projects     │  ⚠ changed since saved       │  │               │                       │
│   • UWRT      │  [Edit entry text]           │  └───────────────┘                       │
│  Education    │                              │  ✓ 1/1 page · ends 0.4 lines short       │
│  Skills       │  tag filter: embedded cv …   │  style: size [10pt] margin [0.5in]       │
│  Layout       │                              │                                         │
└───────────────┴──────────────────────────────┴─────────────────────────────────────────┘
```

| Behaviour | Detail |
| :--- | :--- |
| Document type | A switch at the top: **Resume** or **Portfolio**. Portfolio mode works the same way on portfolio projects: choose projects per sheet, their bullets and picture height, with the same live fit check (max 2 sheets). |
| Tabs (T8) | One tab per entry, grouped by section, plus **Skills**, **Layout** (section order, section titles, contact fields) and **Copy** (§5.1). An entry tab shows its bullets with include checkboxes, up/down order, and the entry's tags to filter by. An entry whose body changed since the resume was saved is marked ([data-model §5.1](data-model.md#51-when-an-entry-changes)). |
| Live preview | Every change re-renders `<ResumeDocument>` and re-runs `measure()` ([pdf-rendering §3](../pdf-rendering/README.md#3-fit-measurement-srclibfitmeasurets-new)) on the next animation frame. The badge shows fits / overflow / short / tight. |
| Style | Base size, line spacing and entry gap sliders inside the schema's limits ([data-model §5](data-model.md#5-resume-resumesidjson)), for the last bit of fitting. |
| Saving | Every resume → `src/data/resume/resumes/<id>.json`, with a note that it goes public on the next push (RP26). Validated with the shared schema and `resolveResume` before writing. Ctrl+S saves. |
| Saving a resume that does not fit | Allowed, with a warning, but the push will fail CI: every resume is public and checked. |
| Editing entries | "Edit entry" opens the entry's front matter as form fields and its body as a markdown text box, and writes `src/data/resume/entries/<id>.md` (front matter serialized with the `yaml` package). "New entry" creates one in any section. Shows a banner: *entries are public*. Entries can also be edited directly as files in the editor. |
| Unsaved work | The working copy is kept in `sessionStorage`, restored on reload, and a `beforeunload` prompt warns about unsaved changes. |
| Print / PDF | `window.print()`; the print stylesheet hides everything except the sheet. Before printing, `document.title` is set to `Yuchen-Lin-Resume-<resume label>`, because Firefox uses the title as the PDF file name. |

**Dev-server reload.** Saving a file under `src/data/resume/` makes Astro's
dev server notice the change and may reload the page. The builder therefore
loads its data through the adapter (not from the built page) and restores its
working copy from `sessionStorage`. A reload costs a flicker, not work.
*To verify early in implementation.*

## 7. Test plan

| Check | How |
| :--- | :--- |
| CSV round-trip: quotes, commas, newlines, unicode, unknown columns | Vitest on `src/lib/csv` |
| Counters: today in local time, around midnight | Vitest with a fixed clock and time zone |
| Path allowlist: `..`, absolute, symlink, outside prefixes | Vitest on the endpoint's path check |
| Conflict: stale ETag → 409 | Vitest against the middleware with a temp directory |
| Origin / `X-Tools` / Host guards | Vitest against the middleware |
| Endpoint absent from the build | `dist/` test |
| Firefox: preview fit matches print; `@page` size honoured | Manual check list, once per browser update that matters |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-15 | The save endpoint is an Astro integration on `astro:server:setup`. | That hook exists only under `astro dev`, so the endpoint cannot ship. |
| DD-16 | Writes are whole-file, atomic, and guarded by content ETags. | No half-written CSV; no silent overwrite after a `git pull`. |
| DD-17 | Origin, custom header and Host checks on the endpoint. | Other sites open in the browser cannot write my files. |
| DD-18 | Hand-written RFC 4180 CSV with unknown-column preservation. | Small, tested, and never drops data I added by hand. |
| DD-19 | Dates in local time. | "Applied today" must match my day. |
| DD-33 | Commit button runs fixed git commands in `private/` only, via `execFile`. | Convenient commits with no command injection and no reach into the public repo. |
| DD-20 | Tools are Preact islands, sharing `ResumeDocument` with `/resume`. | One renderer everywhere. |

## Open questions

None at the moment.
