# Development: detailed design

**Status:** Draft

Traces to: [architecture/development](../../architecture/development/README.md), D1–D4, DV1.

## 1. Post layout

Unchanged pipeline: one folder per post, as every other section.

```
src/content/blog/<slug>/
  index.md
  figs/…          optional
```

A folder even for posts without images, so adding an image later never means
moving the file and changing its URL.

## 2. `npm run new:post` (`scripts/new-post.mjs`, new)

```bash
npm run new:post -- "Writing a CAN driver for Zephyr"
```

1. Slugify the title: `writing-a-can-driver-for-zephyr`; refuse if the folder
   exists.
2. Create `src/content/blog/<slug>/index.md`:

   ```yaml
   ---
   title: "Writing a CAN driver for Zephyr"
   category: "Develop"
   author: "Yuchen Lin"          # from src/data/site.ts
   date: 2027-01-01              # today, local time
   summary: ""
   draft: true
   ---

   ## 
   ```

3. Create an empty `figs/` folder and print the path and the dev URL.

`draft: true` keeps it off the live site until I remove the line. `summary` is
required by the schema, so an unfinished post with an empty summary still
builds as a draft. The schema allows an empty summary only when `draft` is
true.

## 3. Listing

`/blog` keeps the current plain listing (`SectionIndex.astro`): newest first,
grouped by `group` or folder. No tags, no tag pages, no PDF (DV2, DV3).

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-23 | Folder per post, always. | Stable URLs; images can be added later. |
| DD-24 | `new:post` scaffolds a draft with pre-filled front matter. | Answers D4; drafts never leak. |

## Open questions

None at the moment.
