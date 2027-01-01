# Resume & Portfolio: detailed design

**Status:** Draft

Traces to: [architecture/resume-portfolio](../../architecture/resume-portfolio/README.md).

| Document | Covers |
| :--- | :--- |
| [`data-model.md`](data-model.md) | Files and schemas for profile, entries, skills, resumes and portfolio; how a resume resolves; migration from `resume.json`. |
| [`pages.md`](pages.md) | The shared `ResumeDocument` component, `/resume`, `/resume/portfolio/`. |
| [`tools.md`](tools.md) | Storage adapter, dev-only save endpoint, tracker, resume builder, CSV format. |

Page fit and PDFs are shared with Solutions and live in
[`pdf-rendering/`](../pdf-rendering/README.md).

## How the pieces connect

```
 src/data/resume/ (public)          private/ (submodule)
  profile, sections, entries/*.md,   resumes/*.json, applications.csv,
  resumes/embedded.json, portfolios  tracker.json
        │                                     │
        │ build time                          │ runtime, localhost only
        ▼                                     ▼
  resolveResume()  ◀──── same code ────  storage adapter ◀── /__tools/fs
        │                                     │
        ▼                                     ▼
  <ResumeDocument> ── /resume ──▶ PDF    tracker, resume builder
        (Preact, rendered at build;       (<ResumeDocument> again, live
         sheets + measure())               in the browser, + measure())
```
