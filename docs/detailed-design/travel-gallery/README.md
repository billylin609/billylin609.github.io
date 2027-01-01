# Travel + Gallery: detailed design

**Status:** Draft

Traces to: [architecture/travel-gallery](../../architecture/travel-gallery/README.md), TG1.

## 1. Carried over

No structural changes. `/travel` (the places strip, photo grid and lightbox in
`src/pages/travel/index.astro`) and the travel front matter (`cover`,
`location`, `album`) stay as they are. Only site-wide changes apply: the print
stylesheet and the four-section nav.

## 2. Photos

Prepared by hand as today: convert HEIC to JPEG and downscale before
committing. No helper script (TG2).

## Decisions

| # | Decision | Reason |
| :--- | :--- | :--- |
| DD-25 | Travel is carried over unchanged: no map, no photo helper. | Your answer (TG2). |

## Open questions

None at the moment.
