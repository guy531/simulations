# Course simulations site

Interactive physics simulations for Open University courses.
Served by GitHub Pages from `main` / root: https://guy531.github.io/simulations/ .
Chat with the user in Hebrew. Keep project decisions in this file (it travels with the repo).
This repo is public: never put personal details, local paths, emails or private notes here;
those go in `CLAUDE.local.md` (git-ignored).

## Sync and publishing
GitHub is the sync between computers (the repo is not kept in a cloud-synced folder).
- At the start of every session: `git pull` before anything else.
- At the end of work: commit locally, then ask the user before every `git push`.
  Pushing publishes the site (Pages rebuilds in about a minute).
- If a pull reports a conflict, merge the versions; never overwrite.
- Commit messages: no `Co-Authored-By: Claude` trailer or other AI attribution (owner's decision, 2026-12-06).
- `drafts/` is git-ignored: mockups and experiments go there.
- Local preview: `.claude/launch.json` runs `python -m http.server 8765` in the repo root.

## Decisions
- Interface language: Hebrew (RTL). Quantum Mechanics II simulations are in English.
- The site is linked from elsewhere, not embedded: no embed mode needed.
- Grouping inside a course is chosen per course: by study units (e.g. Yesodot) or by lecture numbers.
  Ask the user which for each course before building it.
- No build step: plain HTML/CSS/JS, libraries from CDN (e.g. KaTeX). Responsive; many students use phones.
- Keep the site simple; confirm page structure with the user before adding index pages or thumbnails.
- A catalog written as a `.js` script (not JSON) lets pages also work when opened from disk (file://).
- Page structure (Guy, 2026-12-06): one home page, a plain list (no cards grid) of courses in this order:
  יסודות הפיסיקה, מכניקה סטטיסטית, אלקטרומגנטיות, מכניקת קוונטים. Under each course its lectures/units as links.
  A lecture IS its page: the header shows the lecture title and a drop-down list of the lecture's simulations;
  opening a lecture opens its first simulation. Few clicks: no course pages
  (`<course>/index.html` only redirects to `index.html#<course>`). Lecture link from outside: `index.html#em-lecture-03`.
- Look (chosen 2026-12-06): "lab notebook". Cream paper background with a fine grid on plots,
  dark-blue ink (#1f2a44), red-orange accent (#b0412e), small corner radius. Fonts: Heebo (headings and text; Guy dislikes
  Frank Ruhl Libre and decorative Hebrew fonts), IBM Plex Mono (numbers). Not the old site's look. Dark mode: night-blue paper, cream ink.
- Old-site simulations are ported later, in the new pattern.

## Courses (planned folders)
- Analytical Electromagnetism (אלקטרומגנטיות אנליטית, 20589) → `em/`, grouped by lecture.
  One simulation per worked example (the grey boxes) of the typed lecture notes, then extras.
  Site "lecture 3" = magnetostatics (it sits at the end of the typed lecture 2 document).
- Quantum Mechanics II → `qm2/` (English)
- Statistical Mechanics → `stat-mech/`
- Physics Fundamentals (יסודות הפיסיקה, 20125) → `yesodot/` (by study units)

## Conventions
- English, lowercase, hyphenated folder/file names; Hebrew only in page content.
- Zero-padded numbering: `lecture-01`, `unit-01`, …
- One simulation = one HTML file that works standalone by URL; uses only `shared/` + CDN.
- Adding a simulation = the file + one entry in `shared/catalog.js` (title, short description).
- Files: `shared/site.css` (tokens, layout), `shared/sim.js` (theme, KaTeX, canvas helpers: fit, axes, rich, arrow, poly,
  redrawOn), `shared/pages.js` (home page from the catalog). Each group in the catalog has an `id` (e.g. `lecture-03`).

## Simulation page pattern (set by `em/lecture-03/square-loop.html`)
- Header (compact): breadcrumb (site › course), then lecture title and the drop-down of the lecture's simulations
  in one row (filled by `shared/pages.js`), and the light/dark switch (a pill switch, not a text button).
- One screen (Guy, 2026-12-06): on a computer the header + simulation fill exactly the window (`.screen`), with no
  scrolling to reach the best view; theory and "נסו בעצמכם" come below it. Narrow/short screens just flow.
- Theory text starts at the right edge (under the sidebar), not centred. KaTeX runs LTR inside RTL text;
  use \mathrm{} (not \text{}) for word subscripts.
- Sidebar cards: parameters, display options, readouts + badge. Keep them compact (Guy): tight spacing, no hint
  lines (hints go in the picture's caption), no readout that repeats a slider value, short badge texts.
- No zoom/view-size controls (Guy): the picture's size follows what is shown (e.g. the probe point), in a few fixed steps.
- Curves: exact and approximation are both solid lines, told apart by colour only (Guy, 2026-12-06: no dashed curves).
  Main: picture (left/top) and graph, each with a caption. Below: theory with KaTeX in the lecture's notation, then "נסו בעצמכם".
- Physics in dimensionless units stated on the page (e.g. a = 1, B in μ₀I/a). Check numbers against the lecture's formulas.
- Canvases draw LTR (`ctx.direction`), sliders are LTR; text around them is RTL.
- Check every page through a local server (`python -m http.server 8765`), not file://: the browser pane shows local
  files as a static snapshot. Check desktop, phone (375 px) and dark mode, and the console.
- Waiting for Guy's comments on the first simulation; apply them to the pattern before the next ones.

## Next steps
1. Get Guy's comments on the square-loop simulation and fold them into the pattern.
2. One simulation per remaining magnetostatics example: Biot–Savart cube, Ampère thick wire,
   rotating charged shell (tilted axis; axis z), rotating solid ball (m = ωQR²/5).
