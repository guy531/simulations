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

## Decisions
- Interface language: Hebrew (RTL). Quantum Mechanics II simulations are in English.
- The site is linked from elsewhere, not embedded: no embed mode needed.
- Grouping inside a course is chosen per course: by study units (e.g. Yesodot) or by lecture numbers.
  Ask the user which for each course before building it.
- No build step: plain HTML/CSS/JS, libraries from CDN (e.g. KaTeX). Responsive; many students use phones.
- Keep the site simple; confirm page structure with the user before adding index pages or thumbnails.
- A catalog written as a `.js` script (not JSON) lets pages also work when opened from disk (file://).

## Courses (planned folders)
- Analytical Electromagnetism → `em/`
- Quantum Mechanics II → `qm2/` (English)
- Statistical Mechanics → `stat-mech/`
- Physics Fundamentals (יסודות הפיסיקה, 20125) → `yesodot/` (by study units)

## Conventions
- English, lowercase, hyphenated folder/file names; Hebrew only in page content.
- Zero-padded numbering: `lecture-01`, `unit-01`, …
- One simulation = one HTML file that works standalone by URL; uses only `shared/` + CDN.
- Adding a simulation = the file + one entry in the catalog (title, short description, optional textbook section).

## Next steps
1. Agree on page structure and look, then create `shared/`, the catalog, the home page,
   and one complete example simulation to set the pattern.
