# Resume & Portfolio

**Status:** Draft

Two features live under this section:

- **A. Resume & portfolio pages**: public web pages with a strict page budget
  and a PDF download.
- **B. Application tools**: pages on the site that track job applications,
  copy fields to the clipboard for company forms, and build resumes.
  The tools are public. **The data they work on lives in a private GitHub
  repo, checked out on my disk as a submodule.**

They share one data source (§A.2), so a resume edit also changes what the
tools copy.

---

## A. Resume & portfolio pages

### A.1 Requirements

| # | Requirement |
| :--- | :--- |
| R1 | The resume is a web page at `/resume`, readable on screen and on mobile. |
| R2 | The resume downloads as a PDF from a button on the page. |
| R3 | The resume prints to **exactly 1 US Letter page, with no empty space at the bottom**. |
| R4 | The portfolio prints to **at most 2 US Letter pages, and the last page has no empty space at the bottom**. |
| R5 | After editing and pushing, I find out whether a limit was broken before the change goes live, and locally before I push. |
| R6 | The website is the only place the resume lives. The Google Doc and `scripts/sync-resume.mjs` are retired. |
| R7 | Experience is stored as **entries**, one per role, project or school. A resume is a **combination of entries**, so I can build many resumes, each tailored to a kind of application. |
| R8 | **Every resume is public.** The **embedded** resume is the main one, shown first at `/resume`; visitors can switch to the others (robotics, QA, …), each with its own PDF. Embedded development is my main selling point. |

### A.2 Content model: entries and resumes

Two layers. **Entries** hold everything I have done, written once. **Resumes**
pick from them.

```
src/data/resume/                         (proposed; final format in detailed design)
  profile              contact, links, headline   ← also read by the tracker's clipboard
  sections             which sections exist (customizable: add awards, …)
  entries/             the library: one markdown file per entry
    etas-2026.md       front matter: section, org, role, dates, location, tags
    qnx-2025.md        body: the bullets
    skills-software.md …
  resumes/             compositions: which entries, in what order, which bullets
    embedded           ← the main one, shown first at /resume
    robotics, qa, …    ← also public, selectable on /resume
src/content/resume/<project>/index.md    portfolio pages (exist today)
```

A resume references entries; it never copies text:

```
resume "embedded"
  headline: override or inherit from profile
  sections:
    experience:  etas-2026 [bullets 1, 3], qnx-2025 [all]
    projects:    uwrt-drivetrain [2]
    education:   uwaterloo-syde
    skills:      skills-software, skills-protocols
```

- **One edit, everywhere.** Fixing a bullet in an entry updates every resume
  that uses it.
- **Each resume is checked on its own.** Every resume must pass the 1-page,
  no-gap rule (A.4), not only the main one.
- **Public vs. personal.** Entries and **all resumes** are in the public repo
  and on the site (RP26). Only application tracking is personal (B.3).
- **Resumes are built in the resume builder (B)**, with a live page preview
  that shows the fit. Each entry is its own tab, as you asked.

Each entry is a **markdown file** (RP20): the fields a form asks for (title,
company, location, dates) go in the front matter, so the tracker can copy them
one by one, and the bullets are the body. Resumes are small JSON files that
only list entries and bullet numbers.

### A.3 Rendering: one HTML, two media

```
resume data ─▶ /resume (HTML) ──screen CSS──▶ web view
                     │
                     └──print CSS──▶ headless Chromium ─▶ resume.pdf + page count
```

- Screen and PDF come from the **same page**; print CSS hides navigation and
  applies the page profile (size, margins, font size).
- Page profile: **US Letter** (8.5 × 11 in).
- Portfolio gets its own print route (e.g. `/resume/portfolio/`), since it is a
  separate 2-page document, and its own `portfolio.pdf`.
- Uses the shared HTML → PDF capability ([overview §5](../README.md#5-shared-capability-html--pdf)).

### A.4 Page-limit check (R3–R5)

| Document | Rule | Fails when |
| :--- | :--- | :--- |
| Every resume (main and others) | pages = 1 **and** no gap at the bottom | content overflows onto page 2, or the page ends short |
| Portfolio | pages ≤ 2 **and** no gap at the bottom of the last page | 3+ pages, or the last page ends short |

**No gap** means the space between the last line of content and the bottom
margin is less than one line of body text. One line is the smallest step
content can actually move by, so a stricter rule could never pass. The
renderer reports the gap in lines (e.g. "ends 3.5 lines short"), so I know how
much to add or cut.

This makes the fit two-sided: too much content fails, and so does too little.
The check tells you which way you missed.

**One measurement, two places.** The fit is measured by a single script that
lays the page out at US Letter size in the browser. The resume builder runs it
live, and CI runs the same script in headless Chromium. So the builder and CI
can never disagree.

Where you find out:

| When | How |
| :--- | :--- |
| While editing | The resume builder (B) and a preview mode on `/resume` draw the page boundary and show "1 / 1 page", "overflow: 2 lines" or "ends 3.5 lines short". Instant, no build. |
| Before pushing | `npm run check:pages` builds, renders the PDFs and prints pass/fail with the page counts. |
| On push | The same check runs in the GitHub Actions build. A failure **blocks the deploy**, so the live site keeps the last good version, and GitHub marks the commit red. |

### A.5 Interfaces

| Interface | Direction | Contract |
| :--- | :--- | :--- |
| Entries → resume | build time | A resume references entry and bullet ids; the build fails on an id that does not exist. |
| Resumes → `/resume` pages | build time | Typed schema; build fails on a missing field. |
| Entries → resume builder | in browser | The builder reads entries and resumes through the storage adapter (B.4). |
| Page → PDF renderer | post-build | URL + page profile in; PDF + page count + fill ratio out. |
| PDF renderer → CI | post-build | Exit code ≠ 0 on a broken limit; report on stdout. |
| Page → visitor | static | `/resume/pdf/<resume-id>.pdf` for every resume, `/resume/pdf/portfolio.pdf`, as plain files. |

---

## B. Application tools: tracker + resume builder

### B.1 Requirements

| # | Requirement |
| :--- | :--- |
| T1 | The tools are pages on the public site. |
| T2 | My personal data (applications and the companies I apply to) lives in a **private GitHub repo**, checked out on my disk as a submodule of this repo. It never appears on GitHub Pages or in the public repo. |
| T3 | Lists every job: company, position, direction (embedded, robotics, automation, computer vision), role type (developer or QA), posting link, status. |
| T4 | Shows counters: **total applications made** and **applied today**. |
| T5 | Filters and groups by direction and status. |
| T6 | Clipboard: for every experience, project and school in a resume, one click copies the **position title, company name, location, dates, or body text** as plain text, for pasting into a company's application form. Also name, email, phone and links. |
| T7 | Every change in the tool is written straight back to the CSV, so the file always matches what the tool shows. |
| T8 | Resume builder: browse entries (one tab each), compose a resume with a live 1-page preview and the gap check, and save it as a PDF. |
| T9 | Each application records which resume it was sent with. |
| T10 | Works in **Firefox**, my main browser. |

### B.2 The core problem: saving from a static page

The tools need to **write** files: the CSV (T7), resumes, and
entries when I reword a bullet in the builder. A page served by GitHub Pages is
static and cannot write anywhere on its own. The Chrome-only API that lets a
page edit a file on disk (File System Access) does not exist in Firefox, so it
is ruled out by T10.

That leaves three ways for the tools to save. Whichever is chosen, the tool
code talks to one **storage adapter** interface (B.4), so the choice can change
later, or a second option can be added, without touching the tools.

| | A. Site served from my machine | B. GitHub API from the public site | C. Open file / download copy |
| :--- | :--- | :--- | :--- |
| **How** | `npm run dev` serves the same site on `localhost`. In dev mode only, a small save endpoint writes files into the repo on disk. | The tool page on the live site reads and commits files in the private data repo through GitHub's API, using a token I paste once into the browser. | I pick the CSV with a file dialog; saving downloads a new copy that I move back over the old one. |
| **Where saves land** | Straight into the local CSV and entry files. I commit them when I want. | A commit in the private repo on GitHub. My local submodule updates on `git pull`. | My Downloads folder. |
| **Works in Firefox** | Yes | Yes | Yes |
| **Works away from my computer** | No | Yes, any browser I am signed into | Only with the file to hand |
| **Can edit entries (public repo)** | Yes, writes the files; I push | Yes, commits to the public repo (token needs that access too) | No |
| **Setup / risk** | Start the dev server | A token with write access is stored in the browser | None, but manual every save |
| **Meets T7** | Yes | Yes, on GitHub; locally after a pull | No |

**Decided: A (RP13), with the adapter interface so B can be added later.** It is
the only option where a change lands in the CSV on my disk immediately, which
is what T7 asks for. It needs no token, and it handles editing entries too.
The tools are still pages of the site: the live site shows them, and
they save when the site runs from my machine. B is worth adding if I want to
log applications from another computer. C is a last resort.

Whichever option: the clipboard works on both `localhost` and HTTPS, and a
resume's public PDF is made by the build after I push (A.3). The builder can
also print any resume straight away with the browser's print-to-PDF.

### B.3 Private data repo

A separate **private** GitHub repo, added to this repo as a submodule:

```
billylin609.github.io/            (public)
  private/ ──submodule──▶  <private data repo>
    applications.csv
    tracker.json                directions and role types
```

- **Public side:** only the path and URL in `.gitmodules` are visible. The
  contents are not readable without access to the private repo.
- **CI:** the publish workflow does not check out submodules, so the build
  never sees the data. The build must never depend on `private/`. The build
  ignores the folder, and a missing `private/` is normal.
- **Backup and history:** every commit in the data repo is a snapshot of the
  application history.

`applications.csv` columns (draft):

| Column | Example | Notes |
| :--- | :--- | :--- |
| `id` | `2027-001` | Stable key, so rows can be edited safely. |
| `company` | ETAS | |
| `position` | Embedded Software Intern | |
| `direction` | embedded | `embedded`, `robotics`, `automation` or `computer-vision`. |
| `role_type` | developer | `developer` or `qa`. Developer roles are the focus; QA is tracked separately. |
| `link` | https://… | Posting URL. |
| `status` | to-apply / applied / interview / offer / rejected | |
| `applied_on` | 2027-01-04 | Empty until applied. Drives the "today" counter. |
| `resume` | embedded | Id of the resume sent with this application. |
| `contact` | Jane Doe, recruiter | Contact person at the company, free text. |
| `notes` | | Free text. |

Counters are computed from the file, not stored: *total* = rows with
`applied_on` set; *today* = rows where `applied_on` is today.

### B.4 Interfaces

| Interface | Contract |
| :--- | :--- |
| Tool → storage adapter | `list(path)`, `read(path)`, `write(path, text)`. The tools never know where files really live. |
| Adapter A → disk | Dev-only endpoint, present only when the site runs on `localhost` in dev mode; absent from `dist/`. Accepts only paths under `private/` and `src/data/resume/`. Writes the whole file at once (temp file + rename), so a crash never leaves a half-written CSV. |
| Adapter B → GitHub (if added) | GitHub Contents API with a fine-grained token limited to the named repos. |
| Tool → clipboard | `navigator.clipboard.writeText`, one field at a time. |
| Live site, no adapter available | The tools show a clear "read-only: run the site locally to save" state instead of failing silently. |

---

## Future: suggesting entries from a job posting

Not in this version (RP15 keeps it simple). Recorded so the design leaves room
for it:

- The tracker already holds each job's posting link.
- Later, the tool opens the posting, reads its text, and suggests which
  entries and bullets fit it, using the tags on entries and bullets (DD-10) to
  match the posting's keywords.
- Reading another website from a page hits the browser's cross-site rules, so
  this would run in the dev-only endpoint, which can fetch any URL. The storage
  adapter design does not need to change.

---

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| RP1 | The site renders the PDFs itself instead of linking to a Google Docs export. | Page limits can only be checked on a file we produce. |
| RP2 | The page-limit check runs in CI and blocks the deploy on failure. | "I need a way to know", and a broken resume never goes live. |
| RP3 | The tools are public pages on the site. They read and write files through a storage adapter interface. | The tools are on the site; where data is saved can change without rewriting them. |
| RP4 | The tracker's clipboard reads the same resume data as the page. | One place to edit; what I paste matches my resume. |
| RP5 | The resume lives only in the repo; the Google Doc and its sync script are retired. | The resume is tailored per application, which needs entries that can be combined. A single doc cannot do that. |
| RP6 | Experience is stored as entries; resumes are compositions of entries. The embedded resume is the main one. | Write each thing once, then combine it into many tailored resumes. |
| RP7 | A page has no empty space at the bottom: the gap must be under one line. Applies to every resume and to the portfolio's last page. | Your answer: "no space at the bottom". One line is the smallest gap content can close. |
| RP8 | The tracker's file is a plain CSV. | It is only viewed through the tool; formatting does not matter, correctness does. |
| RP9 | Page size is US Letter. | Your answer: North American employers. |
| RP10 | Entries and all resumes are public (RP26). | Already filtered for display. |
| RP11 | Personal data lives in a private GitHub repo, mounted as the submodule `private/`. CI never checks it out. | Your answer; gives backup and history without exposing anything. |
| RP12 | Firefox must be supported, so the Chrome-only File System Access API is not used. | Firefox is my main browser. |
| RP13 | The tools save through option A: run the site locally (`npm run dev`); a dev-only endpoint writes to disk. Only the tools need this; everything else works from the live site. | Changes land in the local CSV immediately, no token, works in Firefox. |
| RP14 | Directions: embedded, robotics, automation, computer vision. Role types: developer, QA. | Your answer. |
| RP15 | Start with two or three tailored resumes (for example embedded, robotics/automation, QA) with embedded as the main one. All are public (RP26). | Your answer: keep it simple for now. |
| RP16 | The resume format follows the current Google Doc: Arial 10 pt, 1.15 line spacing, bullet points, a rule under each section heading. | Your answer; see detailed design for exact values. |
| RP17 | The portfolio works like the resume: a designed page per project with the project name, two pictures and bullet points, as in the Google Doc's pages 2–3. | Your answer. |
| RP18 | The phone number is public, in the profile. | Your answer. |
| RP19 | `embedded` is the main resume; all resumes stay selectable in the tools. No bullet variants: a resume picks whole bullets. | Your answer. |
| RP20 | Each entry is a markdown file (front matter + bullets). Formatting of the body is decided later. | Your answer: easy to write, format later. |
| RP21 | Resume sections are customizable: defined as data, any order per resume. | Your answer. |
| RP22 | `/resume` shows the web layout and a PDF download; no paper view on screen. | Your answer: good enough. |
| RP23 | The tracker has a Commit button for the private repo. | Your answer. |
| RP24 | The tools are linked from the site footer. | Your answer. |
| RP25 | The tracker adds one column, `contact` (contact person). | Your answer: nothing else. |
| RP26 | Every resume is public: stored in the public repo, shown on `/resume` with a selector, each with its own checked PDF. `private/` holds only application tracking. | Your answer. |
| RP27 | Embedded development is the lead: the embedded resume opens first, the profile headline leads with embedded software, and the portfolio puts embedded projects first. | Your answer: embedded dev is the main selling point. |

## Open questions

None at the moment.
