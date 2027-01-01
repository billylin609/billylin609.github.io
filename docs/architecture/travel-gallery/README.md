# Travel + Gallery

**Status:** Draft

Places I have been, with a few preview photographs on the site and the full
albums linked out to Google Drive.

## Current state (carried over)

- `/travel` shows a *places been to* strip (newest first), then a photo grid.
- One folder per trip: `src/content/travel/<place>/index.md`, with a `cover`
  image and photographs in `figs/`.
- `[expand]` opens a lightbox with arrow-key and Escape support.
- The full album is linked through the `album` front-matter field.
- Constraints: HEIC is not read by the build pipeline (convert to JPEG first);
  downscale before committing to keep the repo small.

## Interfaces

| Interface | Contract |
| :--- | :--- |
| Trip entry → listing | Front matter: `title`, `date`, `location`, `cover` (required for the grid), `album` (optional). |
| Photos → build | JPEG/PNG beside the entry, converted to WebP at build. |
| Site → full album | External link to a shared Google Drive folder. |

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| TG1 | The site keeps previews only; full albums stay on Google Drive. | Keeps the repo and the page weight small. |
| TG2 | Carried over exactly as it is today: city names, the places strip, the photo grid and lightbox. No map, no photo helper. | Your answer. |

## Open questions

None at the moment.
