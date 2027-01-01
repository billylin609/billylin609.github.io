# Resume data model

**Status:** Draft

Traces to: RP5, RP6, RP10, RP15, RP19–RP21, RP26, RP27, R6–R8.

## 1. Files

```
src/data/resume/                     public, in this repo
  profile.json                       who I am: name, headline, contact
  sections.json                      the resume sections that exist (customizable)
  entries/<entry-id>.md              one markdown file per role, project, school or skill group
  resumes/embedded.json              the main resume, shown first at /resume (RP19, RP27)
  resumes/<resume-id>.json           every other resume (robotics, QA, …): all public (RP26)
  portfolios/main.json               the portfolio: projects per sheet

src/content/resume/<project>/        existing project pages
  index.md, figs/                    full write-up (unchanged)
  portfolio.md                       NEW: the project as it appears in the portfolio

private/                             private submodule (RP11)
  tracker.json                       tracker settings (directions, role types)
  applications.csv                   see tools.md §4
```

- **Content is markdown, compositions are JSON.** Entries and portfolio
  projects are what I write, so they are markdown files (RP20). Resumes and
  portfolios only list what to include; the tools write them, and JSON suits
  that.
- **Ids are file names:** lowercase kebab-case, e.g. `etas-2026`, `embedded`.
  Renaming a file renames the id, and the build then reports every resume that
  still uses the old one.
- The schemas live in `src/lib/resume/schema.ts` (Zod) and are shared by the
  content collections, the dev endpoint and the builder.

## 2. Profile (`profile.json`)

```json
{
  "name": "Yuchen Lin",
  "headline": "Systems Design Engineering at the University of Waterloo, …",
  "contact": [
    { "id": "phone",    "label": "Phone",    "value": "…", "href": "tel:…" },
    { "id": "email",    "label": "Email",    "value": "…", "href": "mailto:…" },
    { "id": "github",   "label": "GitHub",   "value": "billylin609", "href": "https://github.com/billylin609" },
    { "id": "linkedin", "label": "LinkedIn", "value": "yu-chen-uow", "href": "https://www.linkedin.com/in/yu-chen-uow/" }
  ]
}
```

`contact[].id` lets a resume choose and order its contact fields, and lets the
tracker copy each one by name. The phone number is public (RP18).

## 3. Sections (`sections.json`): customizable (RP21)

The list of sections an entry can belong to. Adding a section (awards,
publications, volunteering, …) is one line here; no code changes.

```json
[
  { "id": "experience", "title": "Work Experience",   "layout": "timeline" },
  { "id": "projects",   "title": "Personal Projects", "layout": "timeline" },
  { "id": "education",  "title": "Education",         "layout": "timeline" },
  { "id": "skills",     "title": "Skills",            "layout": "labelled" }
]
```

| Layout | Renders as | Entry fields used |
| :--- | :--- | :--- |
| `timeline` | Heading line (bold role, org, location, dates right-aligned) + bullets | `role`, `roleNote`, `org`, `orgHref`, `location`, `start`, `end`, body bullets |
| `labelled` | One line per entry: bold label in a fixed column, then the body text | `label`, body text |

Only two layouts to start; a new one can be added with the formatting work
(RP20).

## 4. Entry (`entries/<id>.md`)

A markdown file: metadata in the front matter, content in the body.

```markdown
---
section: experience
role: Embedded Security Engineer
org: ETAS
orgHref: https://www.etas.com/ww/en/
location: Waterloo, ON
start: 2026-05
end: 2026-09
tags: [embedded, security]
---

- Refactored two blocking functions into a producer–consumer model, offloading
  batched messaging to a worker thread.
- Prototyped an encrypted image packaging pipeline, using tiarmhex to split
  ELFs into memory sections and TI's MetaImage Creator to merge them into an
  encrypted tri-core appimage.
```

A skills entry (`labelled` layout):

```markdown
---
section: skills
label: Software
---

C/C++, Python, Simulink/MATLAB, Rust, CUDA, PyTorch, Linux, ROS Humble, CMake, Git, Bash
```

| Front matter | Type | Notes |
| :--- | :--- | :--- |
| `section` | id from `sections.json` | Which section the entry belongs in. |
| `role`, `org` | string | `timeline` only. For education: school in `org`, degree in `role`. |
| `roleNote` | string, optional | Regular-weight qualifier after the bold role, e.g. "(Media Systems)". |
| `orgHref`, `location` | string, optional | |
| `start` | `YYYY-MM` | Printed period formatted from the dates (`May 2026 - Sep 2026`). |
| `end` | `YYYY-MM` \| `present` | |
| `label` | string | `labelled` only. |
| `tags` | string[], optional | For filtering in the builder. |

**Body.** For `timeline` entries, a markdown bullet list: each top-level `- `
item is one bullet, and wrapped lines continue it. For `labelled` entries,
plain text. Inline `**bold**` and `[links](url)` work from the start; the rest
of the formatting is decided later (RP20) and only changes how the body is
rendered, not the file layout.

**Bullets are numbered by position** (1, 2, 3, … in the file). A resume picks
bullets by number (§5). There are no bullet variants (RP19).

## 5. Resume (`resumes/<id>.json`)

A resume is only references plus presentation choices:

```json
{
  "label": "Embedded",
  "order": 1,
  "headline": null,
  "contact": ["phone", "email", "github", "linkedin"],
  "sections": [
    { "section": "experience", "items": [
      { "entry": "etas-2026",     "bullets": [1, 2, 3], "seen": "9f2c1a" },
      { "entry": "motorola-2023", "bullets": "all",     "seen": "41be07" } ] },
    { "section": "projects", "title": "Projects", "items": [
      { "entry": "uwrt-technical-director", "bullets": [1, 2, 4], "seen": "c3d901" } ] },
    { "section": "education", "items": [ { "entry": "uwaterloo-syde", "bullets": [] } ] },
    { "section": "skills",    "items": [ { "entry": "skills-software" }, { "entry": "skills-protocols" } ] }
  ],
  "style": { "baseSize": "10pt", "lineSpacing": 1.15, "entryGap": "6pt" }
}
```

| Field | Notes |
| :--- | :--- |
| `label` | Name in the `/resume` selector and in the PDF file name. |
| `order` | Position in the selector; `embedded` is 1 (RP27). |
| `headline` | `null` uses `profile.headline`; a string overrides it (e.g. a robotics angle on the robotics resume). |
| `contact` | Which profile contact ids to show, in order. |
| `sections[]` | In print order; any sections from `sections.json`, in any order. `title` optionally overrides the section's default title for this resume. |
| `items[]` | In print order. Each entry's `section` must match. |
| `bullets` | `"all"`, `[]` (heading only), or bullet numbers in the order to print them. |
| `seen` | Short hash of the entry's body when the selection was last saved (§5.1). Written by the builder. |
| `style` | Small per-resume adjustments the fit can use: base size 9.5–10.5 pt, line spacing 1.10–1.20, entry gap 3–8 pt. Defaults are the Google Doc's (10 pt, 1.15). Limits are in the schema so a resume cannot shrink to unreadable. |

### 5.1 When an entry changes

Picking bullets by number is simple, but inserting or reordering bullets in an
entry could shift a selection onto the wrong bullet. `seen` catches that:

- If an entry's body no longer matches the `seen` hash, the build prints a
  **warning** naming the resume and entry, and the builder marks the entry
  "changed since this resume was saved, check the selection". Saving in the
  builder updates `seen`.
- Editing a bullet's wording changes the hash too; the warning is then a
  reminder to glance at the resume, which is harmless.
- A bullet number past the end of the list is an **error**.

### 5.2 Resolution (`src/lib/resume/resolve.ts`)

```ts
resolveResume(resume, { profile, sections, entries }): ResolvedResume   // throws ResumeError[]
```

- Replaces every id with its content, splits bodies into bullets, formats
  periods.
- **Collects all errors before throwing**: unknown entry or section, bullet
  number out of range, section mismatch, duplicate entry. The build prints them
  all at once.
- Used at build for every resume, and in the browser by the builder. It is the same function in both places.

## 6. Portfolio

Works like the resume (RP17): **projects** hold the content, a **portfolio**
picks and arranges them on sheets.

### Project (`src/content/resume/<project>/portfolio.md`)

Beside the project's full write-up (`index.md`) and its `figs/`, so the
pictures are referenced relatively and optimised by Astro like any figure.

```markdown
---
title: Hack the North 2025
name: QNX Mobility
link: { label: QNX Mobility, href: "https://…" }
images:
  - { src: ./figs/cad.png,   alt: CAD model of the coaxial swerve chassis }
  - { src: ./figs/build.jpg, alt: The finished robot, focus: center 40% }
imageHeight: 3.0in
tags: [robotics]
---

- Prototyped a swerve drive in 36 hours and won the QNX hardware prize among
  100+ competing teams.
- Integrated coaxial swerve modules with [swervepy](https://…) for inverse
  kinematics control.
```

| Field | Notes |
| :--- | :--- |
| `title`, `name` | Printed as `title - name` (heading format in [pages §4.1](pages.md#41-portfolio-format)). `name` alone when there is no title. |
| `link` | Optional; the underlined part of the heading. |
| `images` | **Exactly two** (schema-enforced). `focus` is an optional CSS `object-position` for cropping. |
| `imageHeight` | Default height, `2.0in`–`3.4in`. |
| Body | Bullets, as in resume entries. |

### Portfolio (`src/data/resume/portfolios/main.json`)

```json
{
  "label": "Main",
  "sheets": [
    [ { "project": "qnx-mobility", "bullets": "all" },
      { "project": "uwrt-drivetrain", "bullets": "all", "imageHeight": "2.6in" } ],
    [ { "project": "rover-sparky", "bullets": [1, 2, 3, 5] },
      { "project": "rfd900x-breakout", "bullets": "all" } ]
  ]
}
```

- At most two sheets (schema), and exactly what I list on each.
- `bullets` and `imageHeight` override the project's defaults for this
  portfolio; `seen` works as in §5.1.
- `resolvePortfolio()` checks every reference, collecting all errors, like
  `resolveResume`.

## 7. Content collections (`src/content.config.ts`)

| Collection | Loader | Schema |
| :--- | :--- | :--- |
| `resumeEntries` | `glob('*.md', base: src/data/resume/entries)` | `entrySchema` (front matter); body kept raw |
| `resumes` | `glob('*.json', base: src/data/resume/resumes)` | `resumeSchema`; ids must not clash with project folders or `portfolio`/`pdf` (they share `/resume/<id>/`) |
| `portfolios` | `glob('*.json', base: src/data/resume/portfolios)` | `portfolioSchema` |
| `portfolioProjects` | `glob('*/portfolio.md', base: src/content/resume)` | `projectSchema`, with Astro's `image()` for `images[].src` |
| `profile`, `sections` | `file()` | their schemas |

The existing `entries` collection only matches `**/index.md`, so it never picks
up `portfolio.md`. `private/` is never a collection: it must not reach the
build.

## 8. Migration (`scripts/migrate-resume.mjs`, run once)

| From | To |
| :--- | :--- |
| `resume.json → intro` | `profile.headline` |
| `resume.json → contact[]` | `profile.contact[]`, with ids added; phone added by hand |
| `resume.json → experience[], projects[], education[]` | one `entries/<org-role>.md` each; `period` parsed into `start`/`end`; `notes[]` → body bullets |
| `resume.json → skills[]` | one `entries/skills-<group>.md` per group |
| the current resume (page order, all bullets) | `resumes/embedded.json`, the main resume (RP19) |
| `resume.json → doc, _source` | dropped |
| Google Doc pages 2–3 (portfolio) | a `portfolio.md` per project and `portfolios/main.json`, written by hand from the doc, pictures saved into each project's `figs/` |

After migration: delete `src/data/resume.json`, `scripts/sync-resume.mjs` and
the `sync:resume` npm script, and update the README. The script checks that
`embedded.json` resolves to the same text as the old page before deleting
anything.

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-8 | Entries and portfolio projects are markdown files; resumes and portfolios are JSON; ids are file names. | You write content; tools write compositions (RP20). |
| DD-9 | Dates stored as `YYYY-MM`, printed periods formatted. | One date style across every resume. |
| DD-10 | Bullets are picked by position, guarded by a `seen` hash; no variants. | Keeps markdown bodies plain, and warns when a selection may have shifted. |
| DD-11 | `resolveResume` collects every error before failing. | One build shows every broken reference. |
| DD-12 | Per-resume `style` limited to narrow ranges. | Fit can be tuned without an unreadable resume. |
| DD-30 | Portfolio projects are `portfolio.md` files beside each project page; portfolios pick and arrange them. | Same entry/composition model as the resume; pictures stay with their project. |
| DD-31 | Sections are data (`sections.json`) with a small set of layouts. | Customizable without code (RP21). |

## Open questions

None at the moment.
