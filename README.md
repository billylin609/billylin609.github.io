# billylin609.github.io

The source of my personal website, <https://billylin609.github.io>: my resume
and portfolio, development case studies, travel photos, and worked solutions.

This README is the **user guide**: how to run the site, add pages and write
them. **Why** the site is built the way it is, and **what is still to come**,
are in the project design documents.

## Project design documents

The site is being redesigned. Everything is specified in [`docs/`](docs/README.md):

| Document | Read it for |
| :--- | :--- |
| [Architecture overview](docs/architecture/README.md) | The stack, the site map, the rules every part follows, and every high-level decision with its reason |
| Architecture by section | [Resume & Portfolio](docs/architecture/resume-portfolio/README.md) · [Development](docs/architecture/development/README.md) · [Travel + Gallery](docs/architecture/travel-gallery/README.md) · [Solutions](docs/architecture/solutions/README.md) |
| [Detailed design](docs/detailed-design/README.md) | Files, schemas, scripts and tests for each part, and the **build order** the redesign follows |

**Redesign progress** (steps from the [build order](docs/detailed-design/README.md#build-order)):

| Step | | State |
| :--- | :--- | :--- |
| 1 | Print stylesheet, test setup | Done. The `private/` submodule waits for the private data repo. |
| 2 | Coursework moved into Solutions, old URLs redirected | Done |
| 3–6 | Resume entries, resume pages, PDF export and page-fit check, portfolio | Not started |
| 7–9 | Application tracker and resume builder | Not started |
| 10 | `npm run new:post` | Not started |

Until step 3 lands, the resume still comes from the Google Doc (see
[The resume today](#the-resume-today)).

## Quick start

Needs **Node 22.12 or newer** (Astro 7 refuses to run on older versions).

```bash
npm install          # once, to pull the dependencies
npm run dev          # live-reloading dev server on http://localhost:4321
npm run build        # static build into dist/
npm run preview      # serve what was just built
npm run check        # type-check the .astro files
npm test             # unit tests
npm run test:dist    # checks on the built site (after npm run build)
npm run sync:resume  # re-read the resume from the Google Doc (until step 3)
```

## Publishing

Push to `main`. `.github/workflows/publish.yml` then runs the unit tests,
builds the site, checks the build, and deploys it to GitHub Pages. If any step
fails, nothing is deployed and the live site keeps the last good version. The
workflow can also be started by hand from the Actions tab.

## The sections

The site has four sections. `src/data/sections.ts` is the single source of
truth: it drives the top bar, the mobile menu, the footer, the homepage cards
and `llms.txt`.

| Top bar | URL | Content folder | `category` |
| :--- | :--- | :--- | :--- |
| Resume & Portfolio | `/resume` | `src/content/resume/` | `Resume` |
| Development | `/blog` | `src/content/blog/` | `Develop` |
| Travel + Gallery | `/travel` | `src/content/travel/` | `Travel` |
| Solutions | `/solutions` | `src/content/solutions/` | `Solutions` |

- **Development** and **Solutions** are plain listings, newest first, grouped
  by the `group` field (falling back to the folder name). They share
  `SectionIndex.astro`.
- **Solutions** keeps course work apart from other problems:
  `src/content/solutions/courses/<course>/<assignment>/` for course work
  (e.g. `courses/syde572/assignment1/`), and
  `src/content/solutions/<topic>/<problem>/` for everything else. Old
  `/coursework/...` links redirect to `/solutions/courses/...` automatically.
- **Resume & Portfolio** is a single page: the resume, then a grid of the
  project pages in `src/content/resume/`.
- **Travel + Gallery** opens with a *places been to* strip (newest first), then
  a photo grid. Each trip needs a `cover` image; `[expand]` opens a lightbox
  (arrow keys, Escape). Trips without a `cover` are still listed as text.

A section with nothing in it shows which folder to create, rather than a blank
page.

## Adding a page

One folder per piece of work, with its figures inside it. The first folder
under `src/content/` is the section it belongs to, and **the folder path is
the URL** - keep names lowercase.

```
src/content/blog/new-post/
  index.md        <- the page
  figs/*.png      <- its figures
  script.py       <- the script that produced them, if any
```

1. Create the folder and an `index.md` starting with this front matter:

   ```yaml
   ---
   title: "<Title>"
   category: "Develop"        # Resume, Develop, Travel or Solutions - match the folder
   author: "Yuchen Lin"
   date: 2027-01-01
   summary: "<One or two sentences>"
   ---
   ```

   All five fields are required, and `category` must match the section's
   value from the table above; the build fails otherwise, so a typo is an error
   rather than a page that silently goes missing.

2. Start the body at `##`. The title, date, author and summary are already
   rendered as the page header.

3. Run `npm run dev` and open the folder's path, e.g.
   `http://localhost:4321/blog/new-post/`. The page is also listed on its
   section and the homepage. Nothing to register by hand.

Optional fields:

| Field | Does |
| :--- | :--- |
| `group` | Sub-heading the page is listed under, e.g. `"SYDE 572"`. Defaults to the folder it sits in. |
| `cover` | Image in the same folder. Travel needs one; other sections ignore it. |
| `location` | Shown under the title. Meant for travel. |
| `album` | Link to the full photo album (a shared Google Drive folder). |
| `draft` | `true` keeps the page out of every listing and the build. |
| `math` | Forces MathJax on or off. Left unset, the page is checked for TeX, so you rarely need it. |

### Travel photos

The site carries a few preview shots per trip; the full album stays on Google
Drive, linked with `album`. Put photos in the trip's `figs/` folder, and before
committing:

- convert HEIC to JPEG (the build cannot read HEIC), and
- downscale them, so the repo does not fill up with 4000 px originals.

## The resume today

*Changes in step 3: the resume moves into the repo as markdown entries, and
the Google Doc is retired. See
[Resume & Portfolio design](docs/architecture/resume-portfolio/README.md).*

`src/data/resume.json` is generated from a Google Doc. To refresh it:

```bash
npm run sync:resume
```

The doc must stay shared as **anyone with the link can view**; no credentials
are needed. The doc ID is at the top of `scripts/sync-resume.mjs`. The script
overwrites every heading, date and bullet, and keeps `intro`, the `doc` links,
the `contact` block and each `orgHref`. If a whole section comes back empty,
it refuses to write.

The project pages under `src/content/resume/` are ordinary markdown pages and
are not synced.

## Printing

Every page prints cleanly from the browser on US Letter: navigation is hidden,
the page is always light even in dark mode, figures and equations are never
split across pages, long code lines wrap, and external links print their
address. The rules live in `src/styles/print.css`. Downloadable PDFs come in
step 5.

## Python environment

Python is the main environment in this repository - it is what produces the
figures. [uv](https://docs.astral.sh/uv/) manages it, and `pyproject.toml` and
`uv.lock` pin the versions, so everyone gets the same ones.

Install uv once, if it is not already there:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Then, from the repository root:

```bash
uv sync             # create .venv and install the pinned dependencies
uv run <script>     # run a script inside that environment
```

`uv sync` reads `pyproject.toml`, which needs **Python 3.12 or newer** and
pins numpy and matplotlib. `uv run part1.py` runs a figure script without
activating anything by hand. The `dev` dependency group adds `ipykernel`, for
running the scripts as notebook cells in the editor:

```bash
uv sync --group dev
```

Rerun `uv sync` after pulling, in case the lockfile changed.

## Math syntax

Math is rendered in the browser by MathJax 4. `remark-math` lifts the TeX out
of the markdown verbatim, and `src/plugins/rehype-mathjax-delimiters.mjs` hands
it to MathJax as `\(…\)` and `\[…\]`.

| Want | Write | Notes |
| :--- | :--- | :--- |
| Inline math | `$f(x) = x^2 + 5$` | Single dollars, inside a line of text |
| Display math | `$$` on its own line, then the TeX, then `$$` | Centred block on its own |

```markdown
The objective is $D = (x - x_0)^2$, which expands to:

$$
D = (x - x_0)^2 + \left[(x^2 + 5) - y_0\right]^2
$$
```

### Every piece of TeX must sit inside `$…$` or `$$…$$`

Dollar signs are what mark text as math. Anything outside them is prose, so a
bare LaTeX environment or macro dropped into a paragraph is not picked up -
`\begin{align}` sitting in a paragraph renders as the literal text
`\begin{align}`.

So a multi-line environment is wrapped:

```markdown
$$
\begin{align}
  \frac{dD}{dx} &= 2(x - x_0) + 2\left[(x^2+5) - y_0\right](2x) \\
                &= 2(x - x_0) + 4x(x^2 + 5 - y_0)
\end{align}
$$
```

and so is a cross-reference in running text:

```markdown
Substitute eq. $\eqref{eq:init_point}$ into eq. $\eqref{eq:first_order}$.
```

`aligned`, `bmatrix` and friends work the same way - inside a `$$` block.

### The other trap: never use `$$…$$` inline

`$$` always means display math, so this wrecks the layout:

```markdown
| First | $$0.000$$ |                   <!-- WRONG -->
The point $$(x_0, y_0)$$ is given.      <!-- WRONG -->
```

Use single dollars:

```markdown
| First | $0.000$ |                     <!-- right -->
The point $(x_0, y_0)$ is given.        <!-- right -->
```

### Numbering and referring to equations

Number equations yourself with `\tag`, label them with `\label`, and refer to
them with `\eqref` (parenthesised number) or `\ref` (bare number). MathJax
resolves all three in the browser:

```markdown
$$
D = (x - x_0)^2 + (f(x) - y_0)^2 \tag{1}\label{eq:objective}
$$

From $\eqref{eq:objective}$ we substitute.
```

Because the numbers are manual, they are yours to maintain: insert an equation
in the middle and the ones below it do not renumber themselves.

## Figures

Reference an image relatively and the alt text becomes the visible caption:

```markdown
![Shortest distance from the origin](method1/fig_point_0.000_0.000_init_1.000.png)
```

renders as

```html
<figure><img …><figcaption>Shortest distance from the origin</figcaption></figure>
```

Astro converts the image to WebP at build time, with width, height and
`loading="lazy"` filled in, and gives it a hashed filename. The original stays
in the repo; only the converted copy ships. An image that nothing references is
never built, so dead figures cost nothing but repo size.

Figures are not numbered automatically and there is no cross-reference syntax
for them. If a figure needs a number, put it in the caption text.

## Tables

GitHub-flavoured pipe tables:

```markdown
| Point | $x^*$ | Distance |
| :--- | ---: | ---: |
| $(0,0)$ | $0.0000$ | $5.0000$ |
```

Wide tables scroll sideways rather than stretching the column. There is no
table caption or automatic numbering; a caption goes in a sentence above or
below, or in a `**bold**` line.

## Code listings

A fenced block with a language name is highlighted by Shiki at build time, in a
light and a dark variant that follow the site's theme switcher:

````markdown
```python
def D(x, x0, y0):
    return (x - x0) ** 2 + ((x**2 + 5) - y0) ** 2
```
````

Nothing executes. Code that generates figures lives in the `part*.py` scripts
and is run by hand with `uv run`.

## Quick reference

| Task | Syntax |
| :--- | :--- |
| Inline math | `$x^2$` |
| Display math | `$$` … `$$` on their own lines |
| Multi-line | `align` or `aligned` **inside** a `$$` block |
| Numbered equation | `\tag{1}\label{eq:name}` inside the math |
| Reference it | `$\eqref{eq:name}$` → (1) |
| Figure with caption | `![caption](method1/fig.png)` |
| New page | `src/content/<section>/<name>/index.md` |
| Run the tests | `npm test`, then `npm run build && npm run test:dist` |
| Run a figure script | `uv run part1.py` |
| Dev server | `npm run dev` |
| Never | `$$x$$` inside a line of text, or TeX outside `$…$` |
