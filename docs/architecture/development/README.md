# Development

**Status:** Draft

A development blog of **case studies**: write-ups of things I have built and
the problems that came up, there to read, nothing more. The goal is that **publishing a post means writing a markdown file and
nothing else**.

## Requirements

| # | Requirement |
| :--- | :--- |
| D1 | A new post is one markdown file (plus its images) in a known folder. |
| D2 | No code edits or registration to publish. The post appears in the listing automatically. |
| D3 | Full markdown support: code highlighting, math, figures, tables. |
| D4 | Starting a post is quick: front matter should not have to be typed from memory. |

## Authoring flow

```
npm run new:post "Title"       (proposed helper)
      │
      ▼
src/content/blog/<slug>/index.md   ← front matter pre-filled
      │  write, add figs/
      ▼
npm run dev → preview → git push → live
```

## Interfaces

| Interface | Contract |
| :--- | :--- |
| Post → site | Shared front-matter schema (`title`, `category: Develop`, `author`, `date`, `summary`; optional `group`, `draft`). |
| Post → listing | Listed newest first on `/blog` and the homepage; grouped by `group` or folder. |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DV1 | Posts use the same content collection and schema as the other sections. | One pipeline for math, figures and code. |
| DV2 | Posts are case studies for reading only: no PDF download. | Your answer. |
| DV3 | No tags and no tag pages; the listing stays a plain list, grouped as today. | Your answer: keep it plain. |
| DV4 | One folder per post, and an `npm run new:post` helper to start one. | Stable URLs; easy to add a post (D1, D4). |

## Open questions

None at the moment.
