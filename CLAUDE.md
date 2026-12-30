# Guy Amit's site: personal pages + course simulations

Interactive physics simulations for Open University courses.
Served by GitHub Pages from `main` / root: https://guyamit.com/ (file `CNAME`; domain bought 2026-12-20; DNS points to GitHub Pages).

## The merged site (Guy, 2026-12-20)
The personal Google Site and the simulations become one site in this repo, under Guy's domain, guyamit.com.
Old links may break (Guy resends them to the students).
- Pages: `/` (bio + contact), `/publications/` (papers, talks, interviews and media), `/teaching/` (courses with their materials,
  supervision), `/simulations/` (everything that was at the root: `em/`, `qm2/`, `stat-mech/`, `shared/`), `/extras/`, `/contact/`.
  Personal pages are in English, plain HTML edited by hand; the menu is in English everywhere. Hebrew text on them is marked
  `lang="he"`: it is set in IBM Plex Sans Hebrew with that font's narrow spaces (digits and punctuation stay Plex Mono).
- Below, every simulations path (`em/`, `shared/`, `index.html#em-lecture-03`) is relative to `simulations/`.
- Font changes are for the site only (`--site-font`); the simulation pages always keep Heebo + IBM Plex Mono (Guy, 2026-12-20;
  he saw Plex inside them too and kept the original: in the English ones it is too wide and breaks sidebar lines).
- Design of the site pages (Guy, 2026-12-20): IBM Plex Mono for everything (he wanted a "computer" look and chose it over JetBrains Mono,
  Space Mono, Cousine, Space Grotesk), Hebrew in IBM Plex Sans Hebrew; black and white (white background, black ink, grey lines, no accent colour);
  the simulation pages are black and white too but keep their red accent (see "Look" below). Menu in English on every page: Bio, Publications, Teaching, Extras, Contact (no Simulations item since 2026-12-30: Guy, they are reached from Teaching, which is the item marked on the simulation pages; `/simulations/` and its course pages still work by address and from the simulations' breadcrumb. Contact is its own page `/contact/`: email and address, no phone (Guy); moved out of Bio), then the moon/sun icon right after it (Guy, 2026-12-21); no name in it. Phones: the links in two rows (three, then two), the icon to their right.
  Menu, title and text start at the left edge, like the simulations (Guy, 2026-12-21; before: a centred 1100 px column); lines stay at most 1100 px; Hebrew pages (main dir="rtl") sit in the same column, their lines ending at its right edge (Guy, 2026-12-21; not at the window's right edge). Links are ink. Plain links and plain lists, nothing that looks like buttons or boxes.
  He turned down: simulation pictures on the home page, his photo there.
- The site's own pages (Bio, Publications, Teaching, Extras, Contact) are static and minimal (Guy, 2026-12-21: "super efficient, minimal code"):
  menu, footer and speculation rules written in each HTML file, `/style.css` (about 5 KB) and `/site.js` (theme switch + visit counter) only.
  Changing the menu or the footer = those four files + `addMenu`/`addFooter` in `pages.js`, which draws them on the simulation pages
  (inside `.screen` there). Both menus must stay identical (same positions, checked to the pixel).
  The visit counter runs on any https address, so it needs no change for the domain.
- Open: one name per course (Quantum Physics II / Quantum Mechanics II, Statistical Physics / Mechanics).
- Files moved from Google Drive into the site (Guy, 2026-12-21), next to their page: `teaching/formula-sheet-physics-1-2.pdf`,
  `teaching/thermodynamics-lecture-notes.pdf` (12 MB), `extras/thermodynamic-derivatives-energy-terms.pdf`, `extras/hebrew-equations-template.dotx`.
  To update one, replace the file under the same name. The CV stays a Drive link for now: its PDF holds private contact details,
  which this public repo must not keep (git history keeps them for good); a version without them could move in.
- Teaching (Guy, 2026-12-28): `/teaching/` is a plain list of the courses, in English; each course has its own page `teaching/<course>/`,
  in Hebrew (RTL), only Quantum Physics II in English. A course page lists the lectures, each with its links (notes, slides, simulations),
  or sub-headings by kind (Physics I+II: מצגות, חומרי עזר): whatever suits that course (Guy). Lecture notes are called "קבצי הרצאות", not "רשימות הרצאה" (Guy). Only what exists is listed; a course with no materials has a title only (Guy). On the `/teaching/` list a course with no materials is plain text, not a link (Guy, 2026-12-30): make it a link again when its page gets its first item.
  Files sit in the course's folder (`lecture-03-notes.pdf`, `lecture-03-slides.pdf`). The notes come from Drive: Guy approves each file
  before it is committed (the repo is public and git keeps deleted files); never put other lecturers' materials here.
  A new simulation lecture also gets a line on the course's teaching page.
- Studio decks (Physics I+II): `teaching/physics-1-2/slides/common/` (engine) + `slides/unit-3/<deck>/`. The source is in Drive; to update a deck,
  copy its `index.html`, `img/` and the `common` files it loads again. One change from the source, to repeat after copying `deck.js`:
  the note mode (key N) runs only on localhost, not on the public site.
- Speed (Guy, 2026-12-21: the site felt "heavy"): fonts are served from `simulations/shared/fonts/` (no Google Fonts request; OFL licences there),
  the site's pages preload Plex Mono 400/700; Chrome and Edge fetch the menu's pages as soon as a page is open and other pages on hover
  (speculation rules; pages only, never PDFs). No fade between pages: Guy tried it and did not like it.
  Against flicker (Guy, 2026-12-21): each site page preloads every font it uses (Publications: Mono 500 + Hebrew; Hebrew course pages: Hebrew),
  No view transition (Chrome's paint holding already keeps the old page until the new one paints; Firefox has none). Guy uses
  Firefox: between pages it paints a blank frame in the browser theme's colour (black in a dark theme); `color-scheme` did not help.
  So (Guy, 2026-12-21) `site.js` changes pages in place: a click on a link to a site page (a folder URL on this site) fetches it and
  swaps the menu, <main> and footer; back/forward and scroll positions work; simulations, PDFs and other sites load as usual.
  It fetches the menu's pages at once and other site pages on hover. Every site page must keep `site.js`, one `<main>`, one `<footer>`,
  and no script inside <main> that must run on a click (the course pages' #lecture line runs only on a direct visit).
  The Shostakovich Romance (sheet music Guy prepared himself) stays a Drive link; the composition itself is probably still in copyright, so the file is not in the repo. After the move: one page on the Google Site linking here.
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
- Local preview: one server, `site` in `.claude/launch.json`: `py -m http.server 8765` in the repo root.

## Decisions
- Interface language: Hebrew (RTL). Quantum Mechanics II simulations are in English.
- The site is linked from elsewhere, not embedded: no embed mode needed.
- Grouping inside a course is chosen per course: by study units (e.g. Yesodot) or by lecture numbers.
  Ask the user which for each course before building it.
- No build step: plain HTML/CSS/JS, libraries from CDN (e.g. KaTeX). Responsive; many students use phones.
- Keep the site simple; confirm page structure with the user before adding index pages or thumbnails.
- A catalog written as a `.js` script (not JSON) lets pages also work when opened from disk (file://).
- Page structure (Guy, 2026-12-21): `simulations/index.html` is a static site page in English (like Bio/Teaching): a plain list,
  one link per course with its number, and "(Hebrew)" after a course whose simulations are in Hebrew. Each course has its own page
  `<course>/index.html`, also a static site page (Guy: no boxes, "simple"): title + number, a plain list of lecture links in the
  course's language (`<main lang="he" dir="rtl">`); each `<a id="lecture-03">` points at the lecture's first simulation.
  A new lecture = one line there (a new simulation in a lecture changes nothing there);
  a lecture IS its page: the header shows the lecture title and a drop-down list of the lecture's simulations, and opening a lecture
  opens its first simulation. Lecture link from outside: `em/#lecture-03`. Old links `index.html#em` and `index.html#em-lecture-03`
  still work (a line in `simulations/index.html` sends them on). A new course = its folder, its `index.html` (copy one), a line in the list.
- Look (chosen 2026-12-06, colours changed 2026-12-21): a fine grid on plots, red-orange accent (#b0412e), small corner radius.
  Fonts: Heebo (headings and text; Guy dislikes Frank Ruhl Libre and decorative Hebrew fonts), IBM Plex Mono (numbers).
  Colours (Guy, 2026-12-21, "version 1" of two he saw): black and white like the site (white paper, ink #111, grey lines;
  dark mode #0d0d0d paper, light-grey ink), but the red accent stays on the controls, and curves keep their colours
  (black/white = exact, red = approximation, green third). The cream notebook paper and dark-blue ink are gone.
- Old-site simulations are ported later, in the new pattern.
- Footer on every page (Guy, 2026-12-07; cut down 2026-12-22): only "גיא עמית" / "Guy Amit" and the email guyam@openu.ac.il
  (Homepage and Google Scholar links removed; Scholar stays in Bio's header and on Publications). Written in each site page's HTML,
  and added to the simulation pages by `shared/pages.js` (`addFooter`). Guy asked for these
  public details on the site; they are the exception to the no-personal-details rule above.

- Visit counter (Guy, 2026-12-13): GoatCounter, the same account as study-planner (guy531.goatcounter.com), added by
  `addCounter` in `shared/pages.js` on https only (never on a local copy); no cookies, nothing shown on the page. `?nocount` skips the
  visit, on every page opened in that tab until it is closed: use it when checking the live site in a browser.

## Courses (planned folders)
- Analytical Electromagnetism (אלקטרומגנטיות אנליטית, 20589) → `em/`, grouped by lecture.
  One simulation per worked example (the grey boxes) of the typed lecture notes, then extras.
  Site "lecture 3" = magnetostatics (it sits at the end of the typed lecture 2 document).
- Quantum Mechanics II → `qm2/`, grouped by lecture. All its simulations in English (Guy, 2026-12-07): pages are
  `<html lang="en" dir="ltr">`, the catalog entry has `dir: 'ltr'` (its course page is in English too), pages.js labels the
  header button "Reset", and `Sim.legend` writes text items in the page's direction. Site "lecture 3" = the typed
  lecture 2 document from section 4 ("The real hydrogen atom") to the end (fine structure, hyperfine, examples 5–8, WKB).
- Statistical Mechanics (מכניקה סטטיסטית, 20314) → `stat-mech/`, grouped by lecture (the typed lecture notes "הרצאה N").
  Lecture 3 = the canonical ensemble. Units on its pages: k_B = 1, energies in the system's own unit (J, ε, ħω).
- Physics Fundamentals (יסודות הפיסיקה, 20125) → `yesodot/` (by study units)

## Conventions
- English, lowercase, hyphenated folder/file names; Hebrew only in page content.
- Zero-padded numbering: `lecture-01`, `unit-01`, …
- One simulation = one HTML file that works standalone by URL; uses only `shared/` + CDN.
- Adding a simulation = the file + one entry in `shared/catalog.js` (title, short description); a new lecture also gets a line on its course page.
- Files: `shared/site.css` (tokens, layout, `.seg` radio buttons), `shared/sim.js` (theme, KaTeX, canvas helpers: fit, axes, rich, arrow, poly, legend, arrowKeys,
  redrawOn), `shared/pages.js` (the simulation pages' lecture header from the catalog, menu, footer, counter). Each group in the catalog has an `id` (e.g. `lecture-03`).

## Review notes (key N), the same system as in the lecture decks (2026-12-13)
- `shared/notes.js`, loaded by `pages.js` only on localhost / file://, so the public site never has it. New pages get it
  for free. N = note mode: a click pins a note (page, element, place in it, the controls' values), plus general notes and export to txt.
- A review round: the user says the notes are in. Read them in the Browser pane tab with `JSON.stringify(Notes.all())` (all pages
  at once) or from the exported txt; fix every one and check it; answer note by note in chat. Clear with `Notes.clear()`
  only after all were handled and nothing new was added meanwhile.
- Notes live in localStorage, per browser and per port (always use 8765).
- `python -m http.server` pages may come from the browser's cache: after editing `shared/`, refetch with `{cache: 'reload'}` and reload.

## Guidelines for new simulations (learned from `em/lecture-03/square-loop.html`; copy it as the template)

### Choosing what to build
- One simulation per worked example (grey box) of the lecture, in the lecture's order. Show Guy the list of examples
  and let him choose; do not pick on your own and jump ahead. Build one, take his comments, then the next.
- Use the lecture's exact problem, notation and formulas (cite where it is in the typed notes when asked).
  Extras beyond the lecture (field lines, error plots, 3D) are welcome but say which parts are additions.

### Page layout
- Header (compact): breadcrumb (site › course), then lecture title and the drop-down of the lecture's simulations
  in one row (filled by `shared/pages.js`), and the light/dark switch (a pill switch, not a text button).
  `pages.js` also puts an "איפוס" button (red frame and text, circular-arrow icon on its left) after the drop-down on every simulation page (Guy, 2026-12-06). It resets in place, without a reload
  (a reload blanked the page and made it jump, Guy didn't like it): it keeps every input/select's value at load, puts back
  the changed ones (twice, since one control's code may clamp another), fires their input/change events, clicks
  `aria-pressed` toggles back (3D view), then runs the page's `Sim.onReset(fn)` hooks for state no control holds
  (3D angles, a running animation, a dragged start, the arrows' target). A new page with such state must register a hook.
  On load pages.js also undoes the browser's form restoration (a reload put back old slider values while the code started
  from its defaults: Guy saw a slider at 0 next to "2"), and sets autocomplete=off on the controls.
- One screen on a computer: header + simulation fill exactly the window (`.screen`); no scrolling to reach the best view.
  Theory (KaTeX, lecture's notation) and "נסו בעצמכם" come below. Narrow/short screens just flow; check 375 px.
- Columns (RTL): sidebar on the right, the picture in the middle, the graph on the left; each with a short caption.
- Sidebar compact: tight spacing, no hint lines (hints go in the picture's caption), no readout that repeats a
  slider value, short badge texts. Cards: parameters, display, readouts + one badge.
- Theory text starts at the right edge, not centred.
- Every formula and symbol on the page is KaTeX (Guy, 2026-12-06, "remember I want it like this"): sidebar labels,
  readouts, units line, badges, captions, buttons. Even a single letter: `$z$`, not `<i>z</i>`; vectors `$\mathbf{B}$`.
  Static HTML: `$…$` with `data-math` on `<aside class="side">` and `<main class="stage">`. Text set from JS (badges,
  captions that change): `Sim.math(el, '… $\\mu_0K$ …')`. No `<i>`, `<bdi>` formulas or Unicode-made math (r′, μ₀, B⊥).
  Avoid "symbol: symbol" labels (RTL bidi reorders them); say "הזווית $\theta$ של הנקודה $Q$".
  Exception: text drawn on a canvas, which uses `Sim.rich`.

### Pictures and graphs
- Axis numbers 16 px, axis titles 19 px; the y title centred along the axis (all in `Sim.axes`).
- Curves: exact and approximation both solid lines, told apart by colour (ink = exact, red = approximation). No dashes.
- Numbers: `Sim.fmt` (small values as 4.705×10⁻⁴). Units stated once (e.g. "השדות ביחידות של μ₀I/a").
  Physical units go in the axis titles themselves (Guy, 2026-12-06): `'T (\\mathrm{K})'`; `Sim.rich` sets `\mathrm{…}` upright.
- Legend inside the graph (`Sim.legend`, Guy, 2026-12-06): not in the caption and no y-axis title of several symbols.
  Pass the curve points as `avoid` so it picks a free corner; it shrinks on narrow plots.
- Axes stay still while a point or wall is dragged (Guy, 2026-12-06: the graph "קופץ באופן מוזר ומעצבן"): fixed ranges
  or ranges set by a view slider, never ranges that follow the data; the legend corner likewise not chosen per frame.
- Canvases draw LTR (`ctx.direction`), sliders are LTR (values grow to the right); text around them is RTL.

### Explaining a concept (not a worked example)
- Guy wants it to explain, not only to show: tie it to a system the students already met, show the local picture
  (e.g. a magnifying glass in the natural frame), and show the limits in the derivation happening (h → 0) with exact numbers.

### Interaction (what Guy asked for)
- Drag the key point (e.g. P) directly in the picture; the slider follows. After a drag the arrow keys keep moving it
  (`Sim.arrowKeys(map, {x: [slider, sign], y: [slider, sign]})`, Guy, 2026-12-06); the caption says so.
  A point placed by polar sliders (r, angle): ↑/↓ change its distance from the origin, ←/→ its angle (Guy, 2026-12-07,
  after trying screen right/left/up/down on legendre.html for a day: "תחזיר למה שהיה"). `Sim.arrowKeys(map, (dx, dy, n) => …)`
  takes a function when the target changes (legendre: P or the source r′).
  Every point that sets the picture can be dragged (legendre: P and the source r′); the arrows move the one dragged last. Mouse wheel over the picture zooms.
- Keep a manual view-size slider (Guy rejected an automatic view size).
- A slider for the number of field lines when lines are drawn.
- A button on the picture ("תצוגה תלת־ממדית" / "חתך xz") switches a cross-section to a 3D view of the system:
  orthographic, drag turns it the way the mouse moves (grab the near side), dragging near the point moves the
  point instead, wheel zooms. In 3D show real space curves, not only the symmetry planes; fainter lines at the back.

### Field lines
- Seed them equally spaced in flux, so their density follows the field.
  Exception (Guy, 2026-12-07, "מעט קווים למעלה ולמטה והרבה הצידה"): a cross-section of a 3D axisymmetric field (Legendre)
  with equal-flux lines looks sparse near the axis; there the lines leave at equal angles far away instead, spaced evenly
  all round (offset by half a step from the axis, so the gap across the axis is not double).
- Trace far beyond the view (adaptive step growing with distance, RK4), so lines in view are whole; cache per setting.
- Pair each exact line with its approximation's line (e.g. dipole r = C sin²θ through the same far crossing).
- Draw only the part of a curve near the view: huge canvas coordinates lose dashes and precision.

### Physics checks (always, and report the numbers to Guy)
- Compare the code with the lecture's closed forms (e.g. on-axis field to 1e-15), limits (centre value, far field),
  symmetry (lines in a mirror plane stay in it), closure of field lines, and timing of heavy computations.

### Pitfalls met
- `[hidden]` is forced to `display:none` in site.css (classes like `.ctl` set display and beat it otherwise).
- `Sim.rich` must set its own textAlign (it inherited 'right' and shifted titles).
- In HTML, write < and > in formulas as \lt and \gt (a raw `r<R` opens a tag and breaks the whole formula).
- Word subscripts are upright (B_out, not italic): `Sim.rich` does it for any sub/superscript of 2+ letters,
  in KaTeX_Main (KaTeX_Math has italic letters only, so dropping "italic" is not enough). Pages redraw when fonts load.
- Unit vectors on a canvas: the combining ^ in n̂ lands in the wrong place and a hand-drawn caret looks odd; draw the
  letter, then KaTeX_Main's circumflex ˆ (U+02C6) centred over the letter's ink (`hatLetter` in boundary.html).
- TeX inside a Python edit script: Python turns `\t`, `\a`, `\b`, `\f` into control characters (`\text` became a tab +
  "ext", `\alpha` a bell + "lpha"); edit TeX with the Edit tool, then grep the file for control characters.
- HTML-made formulas (italics, a prime glyph, Unicode subscripts) look odd, and RTL bidi moves primes, colons and
  flips inequalities: hence the all-KaTeX rule under "Page layout". `\lt`/`\gt` inside `$…$`.
- Hebrew text on a canvas: set `ctx.direction = 'rtl'` for it (back to 'ltr' after) and wrap numbers in it in U+2066…U+2069.
- Canvas math like KaTeX (Guy, 2026-12-06: "ln צריך להיות בלי italics"): `Sim.rich` sets only single letters italic;
  function names (ln, exp, cos, cosh, …), digits and operators are upright KaTeX_Main. Add new function names to its FN list.
- Readable level/bar pictures (Guy found the first heat-work picture "קשה מאוד לקרוא"): put each bar right next to the thing
  it belongs to, join them with a line, label each row (n = 1) and print the value at the bar's end; no grid inside a drawing.
- `Sim.rich` knows no `\Delta`, `\tfrac`, `\mathcal` or `\,` (printed literally): write Δ, ℰ, ⟨⟩ as Unicode, plain fractions.
- Log axes: `Sim.axes` skips decades (every 2nd, 5th, …) when ticks would crowd (16 px numbers on a narrow plot).
- `Sim.fmt` wrote 1000 as "1.00e+3" (toPrecision); values ≥ 1000 are now rounded integers.
- `Sim.rich`: small Greek letters italic, capital Greek (Δ, Ψ) upright, as in KaTeX.
- Catalog strings are single-quoted JS: an apostrophe (Dirac's) breaks the whole catalog (no header, no Reset); write ’.
- Curve colours: `--curve2` is the same red as `--accent`; a third curve uses `--curve3` (green).
- Hebrew terms: covariance is "שונות משותפת" (Guy: "אין מילה כזאת קווריאנס"); use Hebrew terms, not transliterations.
- KaTeX inside RTL: `.katex { direction: ltr }`; use \mathrm{} not \text{} for word subscripts.
- A `.check` label is a flex row: wrap its text in one `<span>` when it holds a formula, or each run of words and each
  formula becomes its own column (Guy saw "רק האיבר $n=N$" broken into columns).
- The browser pane shows file:// pages as static snapshots: check through `py -m http.server 8765`;
  after editing shared JS, reload with the cache bypassed. A hidden pane throttles animation frames (timings lie).

## Next steps
1. Remaining magnetostatics example: Ampère thick wire.
   Done: the cube (Biot–Savart; Guy, 2026-12-13: show the voltage source and the leads: the circuit in 3D, a side-view inset in the cross-section), the rotating shell with a tilted axis (A on the z axis), the shell spinning about z (A everywhere, B), boundary conditions (an extra, asked by Guy; a flat sheet in a field was not clear enough, so it is a magnifying glass on the spinning shell, with a Gauss box and an Ampère loop that hug the surface and shrink; Guy, 2026-12-13: the lecture's own surface (section 2.11) was added beside the shell and opens first: a wavy sheet in 3D with K along the wave, field exactly ±μ0K/2 for any profile, plus a uniform B0/B1), the rotating solid ball (rings and slices, building the ball up to m = ωQR²/5; extra: its field lines,
   closed around the null ring s = √(5/6)R), the Legendre expansion of 1/|r−r′| (eq. 2.151; asked by Guy, "be creative": a displaced point charge,
   exact vs N-term equipotentials, divergence inside r = r′, partial sums, and a table of how the ε Taylor terms regroup into P_n),
   the square loop (multipole). The rotating solid ball is the lecture's last example (Guy, 2026-12-13).
   After it comes field-lines (section 2.13, the lecture's last section; Guy, 2026-12-13): B = B0 ẑ + ẑ×∇f, x = q, y = p, z = t, f = −B0 H.
   Field lines in 3D, phase plane and the mechanical twin move together: oscillator, pendulum, pendulum + ε cos(q − z) (Poincaré section,
   a neighbour line at 0.01). The three systems and H = A_z/B0 are additions; chaos needs f to depend on z (told Guy). Legendre has a switch (Guy, 2026-12-13): 1/|r−r′| (the original), electric Φ of a charge at r′, magnetic A of a round loop of radius r′ (exact by elliptic integrals, checked against a direct sum to 4e-14; the monopole and the even terms vanish; ⊗/⊙ show A's direction, with a checkbox). Guy saw a 3D draft of A (arrows on circles, B lines) and turned it down: it stays 2D. Legendre also has a field-line view (contours of Stokes' stream function Ψ, leaving at equal angles far away).
1b. EM site lecture 4 = magnetic materials (notes: "הרצאה מגנטוסטטיקה בחומרים", examples 1–3; example 2 is blank there).
   Guy, 2026-12-07: "תעשה את כולם"; built in the notes' order, waiting for his comments: bound-currents (Tong's picture: N×N
   square loops, net edge current ΔM vs −∂M/∂x), magnetized-sphere (ex. 1; B, μ0H, μ0M lines, σ_M, ring-sum check to 1e-12;
   the notes' p. 4 says "מחוץ" for B = ⅔μ0M, which is the field inside: told Guy), bar-magnet (ex. 2 proposal: finite
   solenoid by Derby–Olbert, checked on the axis to 2e-16 and by a ring sum; H lines from the top base, N_d), solenoid-material
   (ex. 3; Griffiths Table 6.1 χ_m bars, clickable), linear-sphere (extra: sphere / thick shell of linear material in B0,
   4×4 boundary conditions checked against Jackson's cavity formula to 1e-15; far-field lines evenly spaced).
1c. EM site lecture 5 = light, relativity and radiation (typed notes "הרצאה שדות תלויים בזמן"; Guy, 2026-12-14: "את כל העשר"), folder
   `lecture-05`, in the notes' order, waiting for his comments: solenoid-quasistatic (example 1; the "exact" curve is our own numerical solution
   of the coupled equations, checked on the axis against the retarded integral), plane-wave (3D; polarization is an addition), fresnel (TE/TM,
   Brewster, total reflection; beams of finite width only for the eye), conductor (example), moving-wire (exercise; the test charge is an
   addition), moving-charge (exercise; force on Q), relativistic-particle (extra; RK4 beside Newton), switched-wire (exercise I = αt; the step
   current is an addition), lienard-wiechert (circle exercise with A on the axis; oscillation and stopping are additions; field lines drawn from
   emission directions, constant in the charge's Fermi–Walker frame, parallel to E), oscillating-dipole (example; exact near field is an addition).
   The pages use the corrected physics where the typed notes slip (told Guy): the conductor does carry a current, K = 2cε₀E₀ cos(kx sinθ − ωt) x̂;
   TM reflection is (n₂cosθ₁ − n₁cosθ₂)/(n₂cosθ₁ + n₁cosθ₂); the separable "exact" solenoid solution is inconsistent; missing 1/c² factors.
   Pulses of a fast charge: sample in the emission time, not the arrival time, or the peaks are missed.
2. QM II lecture 3 (proposed list, one at a time, Guy: "do one, we will fix and then do the rest"):
   done: fine-structure (all four levels n = 1…4 in one picture, each in three steps and on its own scale, as Guy asked;
   clicking a level chooses it for the readouts and the graph, the other levels are NOT greyed out (Guy tried it and removed it);
   extra: hydrogen-like Z and Dirac's exact energies; a "3D atom" button on the graph (Guy) shows the chosen state's
   surface holding 90% of |ψ|², shaded, turned only by dragging (no auto-rotation, Guy), a quarter cut away with the cut faces painted by density (inner shells,
   nodes); colour = share of spin up (red) / down (green) from the Clebsch–Gordan parts; an m_j / m_ℓ slider in the sidebar.
   Guy did not like a point cloud ("not clear enough"); the surfaces are curves in (s, z) turned about z (|Y_ℓm|² has no φ)).
   Also built (2026-12-07, Guy: "add the rest"; waiting for his comments): hyperfine (example 5: levels + the 4×4 matrix
   in the bases |m_p m_e⟩, |s m⟩, good states; hydrogen/positronium; extra: Breit–Rabi field), two-fermions (example 6:
   |Ψ(x1,x2)|² or its sign with a draggable point and its swap; the 3+1 level diagram with A), wkb-states (example 7 +
   the three conditions: oscillator, x⁴, |x|, bouncing ball, tilted box; exact by Numerov + node counting),
   tunneling (example 8: e^{−2γ} vs exact RK4 transmission, the wave through the barrier; extra: Kemble 1/(1+e^{2γ})).
   Variational principle (section 5 of the full lecture notes PDF, examples 1–3 with blank solutions; Guy, 2026-12-07:
   "do what you think we need, be creative"; put in lecture 3 between two-fermions and WKB, waiting for his comments):
   variational (examples 1a, 1b, 2, 3 + oscillator/Gaussian; ⟨H⟩ against the parameter; "In eigenstates" draws the
   proof as |c_n|² bars; example 3 has ⟨H⟩ = 2p(4p+1)/(2p−1), minimum at p = (2+√6)/4, not 1.72), helium (extra: Z_eff,
   H⁻ to Be²⁺, the charge an electron sees), ritz (extra: N oscillator functions, bounds on four levels against N).
3. Stat mech lecture 3 (Guy asked for all five at once, 2026-12-06; waiting for his comments):
   heat-work (particle in a box: δQ = Σ E dp, δW = −Σ p dE along the path; extra), second-law (D(p‖p_eq) under a
   Metropolis master equation + an ensemble of copies; extra), ising-entropy (example 1; a ring, no domain walls (Guy, 2026-12-15: N adds spins and the radius grows with N, the old spins stay; N up to 200); exact sampling; Z of the ring checked by direct count
   ), covariance (example 2, Callen; open Ising chain in a field, exact sampling by
   transfer matrices), einstein (oscillators re-thermalizing, histogram vs p(n), c(T) with the lecture's 298 K table).
4. Stat mech lecture 4 (classical stat mech, solids, black body; Guy, 2026-12-07: "תעשה כל מה שאתה חושב"; all ten built,
   waiting for his comments): gibbs-paradox (extra), relativistic-gas (example; K_ν scaled), nonideal-box (example, AJP;
   excluded length ℓ = a(1−e^{−βV0})), diatomic (extra; Θr as the lecture's 2ε_r/k), quantum-dot (example), reaction
   (example 2O3⇄3O2; the notes write 3O3 and drop ζ_j in the boxed formula), phonons (extra; exact lattice DOS in 1/2/3D
   vs Debye/Einstein), planck (extra; exact cube mode count vs Weyl, stars/CMB), blackbody-box (example; CT0 = CT + aVT⁴),
   fibre (example; the notes drop the 2 polarizations, the page offers g_p = 1 or 2).
   Open question for Guy: the in-graph legend (`Sim.legend`) is used so far only on the spinning shell and the ball.
5. Stat mech lecture 4.5 (chemical potential, grand canonical, non-ideal gases; Guy, 2026-12-14: "תבנה את כל השמונה"), folder
   `lecture-04-5`, in the lecture's order, waiting for his comments: chemical-potential (two ideal gases, u in box B is an addition;
   random walk on Γ^A Γ^B), grand-ideal-gas (example; counts N in an open region against Poisson), gibbs-ensemble (event-driven piston;
   P⟨V⟩ = (N+1)kT exactly), ensemble-equivalence (σ_E and S/N of the three ensembles, exact), virial (B2 from U(r), van der Waals,
   Metropolis pressure of 100 spheres; checked against Carnahan–Starling), heat-in-ensembles (extra; two sites, four states,
   Q = ∫Σ(E−μN)dp = ∫T dS), max-entropy (the notes have only the title; Lagrange multipliers give each ensemble),
   microcanonical-gas (extra; one particle's momentum from a point on the 3N-sphere → Maxwell–Boltzmann).
   Chemical reactions were left out: lecture 4 has them. Hebrew inside a KaTeX formula comes out reversed: use symbols there.
6. Stat mech lecture 5 (quantum statistics; Guy, 2026-12-14: "כן, את כולן"), folder `lecture-05`, in the lecture's order, waiting for his
   comments: counting (one card per boson state: green cards = fermions, the numbers below sum to g^N), occupation (jump rates 1−n, 1+n, 1),
   density-of-states (exact count vs integral in 1/2/3D, edge correction), fermi-gas (exact Fermi integrals, μ(T), U), metal-heat (exact C_V;
   γ and Θ_D of six metals from Kittel, drawn as lines, not data points), relativistic-fermi (example; the white dwarf is an extra, M_max = 1.456 for μ_e = 2),
   bec (exact sum over plane waves with periodic walls, N = 10²…10⁵), bose-thermo (C_V cusp, P–N isotherms beside condensing nitrogen),
   joule-thomson (example; the notes have no solution, ours: μ_JT = ±λ_T³/(2^{5/2} g k_B)), two-particles (example, Reif 9.1).
