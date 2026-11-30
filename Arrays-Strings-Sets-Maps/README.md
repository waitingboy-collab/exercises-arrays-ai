# Arrays, Strings, Sets – Exercises

SoftUni "Programming Fundamentals with AI": solutions in plain JavaScript.
Tasks 1–5 are Judge tasks for Node.js. Tasks 6–8 are browser apps, also published as a small website: **Rado · Arrays Lab**.

## Live site

| Page | URL |
|---|---|
| Home | https://rado-arrays-lab.netlify.app/ |
| Balancer (task 6) | https://rado-arrays-lab.netlify.app/balancer.html |
| Polygon editor (task 7) | https://rado-arrays-lab.netlify.app/polygon-editor.html |
| Maze (task 8) | https://rado-arrays-lab.netlify.app/maze.html |

The site is in Bulgarian by default (BG/EN toggle in the top bar). It has three visual styles, Blueprint, Liquid and Icons, each with its own WebGL background taken from one of my websites.

## Judge tasks (Node.js)

Each file has exactly one top-level function, which is the part you submit to Judge.
The sample calls from the task examples are at the bottom of each file.

Run them from this folder:

```bash
node plus-minus-sum.js
```

| # | File | Function | What it does |
|---|------|----------|--------------|
| 1 | `plus-minus-sum.js` | `plusMinusSum(arr)` | Starts from `arr[0]`, adds odd-index elements and subtracts even-index ones. Prints the expression and the result, e.g. `5 + 10 - 3 = 12`. |
| 2 | `add-and-subtract.js` | `addSubtractArray(arr)` | Adds the index to even numbers and subtracts it from odd ones. Prints the modified array, then `Sum original` and `Sum modified`. Uses `% 2 === 0` so negative numbers are handled correctly. |
| 2b | `add-and-subtract-validated.js` | `addSubtractArray(arr)` | Same as task 2 but checks the input first: it must be a non-empty array of integers. On bad input it prints an error message instead of crashing. Includes extra invalid sample calls. |
| 3 | `partial-reverse.js` | `partialReverseArray(n, arr)` | Prints the first `n` elements reversed, space-separated. Version B (`slice()` + `reverse()`) is active; version A (loop + `unshift()`) is kept as a comment. |
| 4 | `top-elements.js` | `extractTopElements(arr)` | Returns the elements that are strictly greater than everything to their right. It scans right to left in one pass, so the result is already in increasing order. |
| 5 | `balancer-element.js` | `findBalanceIndex(arr)` | Prints the first index where the left sum equals the right sum, or `no`. Runs in O(n) using the total sum plus a running left sum (see the comments in the file). |

## Browser apps (HTML)

There are two versions of each app:

- **The originals** in this folder (`balancer.html`, `polygon-editor.html`, `maze.html`). Each is a single self-contained file with inline CSS and JS. Open it by double-clicking it.
- **The website versions** in `src/`. Same logic, redesigned, with the WebGL backgrounds, BG/EN text and full keyboard support. These are what the live site serves.

| # | File | What it does |
|---|------|--------------|
| 6 | `balancer.html` | Balancer visualizer with three columns: left numbers, the middle (balancer) element, and right numbers. You can add, edit and remove numbers. The weighing scale tilts toward the heavier side (spring physics on the website) and shows **Balanced** when the two sums are equal. |
| 7 | `polygon-editor.html` | Leaflet map centered on Sofia. In the **Polygon** tab, click the map to add points; each point can be removed or moved up/down, and *View as Array* shows the points as JSON with a *Copy* button. In the **Test Points** tab, click the map to add test points: green means inside the polygon, red means outside. Uses a hand-written ray-casting algorithm. *Needs an internet connection for Leaflet and the map tiles.* |
| 8 | `maze.html` | Shortest path in a grid maze. Sliders set the width and height (5–40). Use the Wall/Start/End modes to edit the grid; you can click and drag to paint walls. *Find Path* runs BFS and shows the route as arrows along with its length, or "No path found". Also has *Clear Path*, *Clear Walls* and *Random Maze*. |

### Website structure

```
src/                    the 4 pages (index + the 3 apps)
  fx/                   shared design system: CSS tokens, top bar, 3 WebGL variants,
                        variant switcher, phone tilt, 3D cards
build.mjs               inlines every <!-- @inline … --> marker → dist/ (no dependencies)
check-dist.mjs          guard: dist/ must hold exactly the 4 HTML files and nothing local
netlify.toml            Netlify config (publish dist/, security headers)
```

Build, check and deploy:

```bash
node build.mjs && node check-dist.mjs && npx netlify-cli@latest deploy --dir=dist --no-build --prod
```

Each page in `dist/` is one self-contained HTML file. Only Google Fonts, Leaflet and the map tiles load from outside.

## How I made it

I built the project in three steps. Each step was one prompt to an AI coding agent working inside VS Code. I wrote the prompts; the agent wrote and ran the code, then reported what it had checked. The full prompts are below, exactly as I used them.

### Step 1: Solve the exercises

I gave the agent all 8 tasks with their example inputs and outputs, plus rules: exactly one top-level function per Judge file, output that matches the examples character for character, comments on the array methods, and a light theme for the apps. The agent ran every Judge file with `node` and compared the output with the expected output.

**Result:** the 6 Judge files, the 3 HTML apps and this README.

<details>
<summary>Prompt 1: solve the tasks (<code>vscode-prompt-arrays.md</code>)</summary>

~~~~text
You are working in my VS Code workspace for the SoftUni "Programming Fundamentals with AI" course, topic "Arrays, Strings, Sets – Exercises". Create a folder `Arrays-Strings-Sets-Maps` and solve all tasks below. Use plain JavaScript (Node.js for tasks 1–5, vanilla HTML + CSS + JS for tasks 6–8). No frameworks, no build tools.

GENERAL RULES FOR TASKS 1–5 (Judge tasks)
- One file per task, named as given. Each file contains EXACTLY ONE top-level function (the Judge accepts only a single function). Any helpers must be inner functions.
- At the bottom of each file, add the sample calls from the examples so I can run `node <file>` and compare the output.
- Output must match the examples EXACTLY (spaces, order, plain ASCII hyphen "-" as minus sign).
- After writing each file, run it with node and confirm the output matches the expected output below. Fix anything that differs.

1) `plus-minus-sum.js` → `function plusMinusSum(arr)`
   Start with arr[0]; then for index i ≥ 1: odd index → add, even index → subtract. Print the expression and the result.
   plusMinusSum([5, 10, 3]) → `5 + 10 - 3 = 12`
   plusMinusSum([5, 15, 23, 56, 35, 3]) → `5 + 15 - 23 + 56 - 35 + 3 = 21`
   plusMinusSum([5]) → `5 = 5`

2) `add-and-subtract.js` → `function addSubtractArray(arr)`
   Even numbers: value + index. Odd numbers: value - index. Careful with negative numbers: use `x % 2 === 0` for even (in JS -5 % 2 is -1).
   Print 3 lines: the modified array via `console.log(array)`, then `Sum original: X`, then `Sum modified: Y`.
   addSubtractArray([5, 15, 23, 56, 35]) →
   [ 5, 14, 21, 59, 31 ]
   Sum original: 134
   Sum modified: 130
   addSubtractArray([-5, 11, 3, 0, 2, 4]) →
   [ -5, 10, 1, 3, 6, 9 ]
   Sum original: 15
   Sum modified: 24

2b) `add-and-subtract-validated.js` — copy of task 2 with input validation: input must be an array, non-empty, and contain only integers. On invalid input print a clear error message instead of crashing. Keep it a single top-level function.

3) `partial-reverse.js` → `function partialReverseArray(n, arr)`
   Take the first n elements, reverse them, print space-separated. Write TWO versions in comments-separated form inside the file: version A with a loop + `unshift()`, version B without `unshift()` (e.g. `slice()` + `reverse()`). Only version B is active; version A stays as a comment.
   partialReverseArray(3, [10, 20, 30, 40, 50]) → `30 20 10`
   partialReverseArray(4, [-1, 20, 99, 5]) → `5 99 20 -1`
   partialReverseArray(2, ["one", "two", 3, 4, 5]) → `two one`

4) `top-elements.js` → `function extractTopElements(arr)` — RETURNS an array (the samples use console.log).
   A top element is STRICTLY greater than every element to its right (the last element is always top). Use the single-pass algorithm: scan right to left, track the max, collect — result comes out increasing, no sort needed.
   [1, 4, 3, 2] → [ 2, 3, 4 ]
   [14, 24, 3, 19, 15, 17] → [ 17, 19, 24 ]
   [41, 41, 34, 20] → [ 20, 34, 41 ]
   [27, 19, 42, 2, 13, 45, 48] → [ 48 ]

5) `balancer-element.js` → `function findBalanceIndex(arr)`
   Print the first index where sum of elements to the left === sum to the right, otherwise print `no`. Use O(n): total sum + running left sum.
   [1, 2, 3, 3] → `2`
   [1, 2] → `no`
   [1] → `0`
   [1, 2, 3] → `no`
   [10, 5, 5, 99, 3, 4, 2, 5, 1, 1, 4] → `3`
   Add short comments explaining how the algorithm works (I want to understand it).

GENERAL RULES FOR TASKS 6–8 (HTML apps)
- Each is a single self-contained `.html` file (inline CSS + JS) that opens directly in the browser.
- LIGHT color theme, clean modern UI, responsive, readable fonts.
- Comment the JS code, especially where arrays, Maps and array methods (map, filter, reduce, splice, etc.) are used.

6) `balancer.html` — Balancer visualizer with 3 columns:
   - Left: list of numbers with input + [Add] and a [Remove] button per item.
   - Middle: the middle (balancer) element value, editable.
   - Right: list of numbers with input + [Add] / [Remove].
   - Show left sum and right sum, and visualize them as a weighing scale (beam that tilts toward the heavier side, smooth CSS animation, "Balanced" state when equal). Update instantly on any change.

7) `polygon-editor.html` — Leaflet + OpenStreetMap (load from CDN), map centered on Sofia, Bulgaria (42.6977, 23.3219), zoom 13. Two tabs:
   [Polygon] tab:
   - Click on the map adds a polygon point; the polygon is drawn live.
   - Table of points (#, lat, lng) with [Remove], [Up], [Down] buttons per row.
   - [View as Array] button shows the polygon as JSON: [{"lat":…,"lng":…}, …] in a modal/textarea with [Copy].
   [Test Points] tab:
   - Click on the map adds a test point; table with [Remove] per row.
   - Each test point is a marker colored GREEN if inside the polygon, RED if outside (ray-casting point-in-polygon algorithm, written by hand, with comments).
   - Recolor all test points whenever the polygon changes.

8) `maze.html` — Shortest path in a maze:
   - Two sliders for width and height (e.g. 5–40) that rebuild the grid (2D array / matrix).
   - Mode buttons: [Wall], [Start], [End]. In Wall mode clicking toggles free/wall (support click-and-drag to paint). Only one start and one end.
   - [Find Path] runs BFS (4 directions) and shows the shortest path with arrows (← ↑ → ↓) in the cells; show path length or "No path found".
   - [Clear Path], [Clear Walls], [Random Maze] buttons.

FINISH
- Create a `README.md` listing every file, what it does, and how to run it (`node file.js` / open in browser).
- At the end, give me a short summary table: task → file → output verified (yes/no).
~~~~

</details>

### Step 2: Turn the apps into a website with my WebGL effects

I collected the real WebGL code from three of my websites (Blueprint, Liquid and Icons) into a `webgl-reference/` folder, and asked the agent to reuse those shaders and performance rules rather than invent new looks. The prompt also set the rules for the build, for the variant switcher (only one WebGL context may exist at a time), for accessibility and for mobile.

The agent tested everything in a real Chrome browser with an automated script, 67 checks in all: every original feature, switching variants 10 times in a row without leaking WebGL contexts, reduced-motion mode, the 375px phone layout, 44px touch targets, and the page without WebGL. It also checked WCAG AA color contrast for every text color in all three styles.

**Two problems came up along the way:**
- The CARTO Positron map tiles my prompt asked for now require an API key; without one, every tile shows an "API KEY REQUIRED" watermark. The map therefore uses OpenStreetMap tiles with a light grey filter. A keyed CARTO URL can be pasted into `CARTO_POSITRON_URL` in `src/polygon-editor.html`.
- The first test run found buttons that were too small on a phone (38px instead of 44px) and one color pair just below AA contrast. Both were fixed.

<details>
<summary>Prompt 2: WebGL website (<code>PROMPT-1-webgl-ui.md</code>)</summary>

~~~~text
You are a senior creative front-end engineer (WebGL + UX/UI, Awwwards-level). Work in my VS Code workspace `Arrays-Strings-Sets-Maps`. It already contains `balancer.html`, `polygon-editor.html` and `maze.html` (vanilla HTML/CSS/JS). Your job: turn these into one high-end mini-site that uses ALL THREE WebGL variants from my own websites, with a variant switcher. Do not touch the Judge `.js` task files.

## 0. Read my reference code first (folder `webgl-reference/`)
These are the real effects running on my sites. Read every file before writing code. Reuse their shaders, physics and performance tricks; do not invent new looks.
- `variant-A-blueprint__rado-skills__webgl.js` + `variant-A-blueprint__rado-skills__fx.css`: "Blueprint". Drafting-paper grid (CSS), faint CNC-toolpath contour lines in WebGL, magnifier lens with crosshair under the pointer, relief lighting from the pointer, and a RED PEN ink trail (toggle via `body.pen-off`). On touch devices the pen draws ticks, circles and underlines by itself. Palette: paper #F3F5F4, sheet #FFFFFF, ink #14171C, machine #44587A, pen #C8232C, marker #FFE15C. Fonts: Golos Text, IBM Plex Mono, Caveat.
- `variant-B-liquid__radoslav-portfolio__webgl.js`: "Liquid". Warm liquid blobs (sage, peach, sand, cream) with rust topographic lines, a lens bulge under the pointer, relief lighting, smooth scroll parallax and an opaque background. Palette: #f7efe1, #e7ecdc, #f3ddb8, #fff8ec, rust #93481f.
- `variant-C-icons__rado-android-apps__webgl.js`: "Icons". A faint grid of rounded-square "app icons" (46px cells). Warm orange/amber blobs drift through it, and a magnifier lens turns icons into lit, embossed buttons. Transparent layer. Palette: cream #fffaf3, stone-200 #e7e5e4, brand #f45512, amber #fcd34d, ink #1c1917, brand-200 #fec9a8.
- `shared__orient.js`: gyroscope → `window.RadoTilt {on,x,y}` + `radotilt` event, with the iPhone permission pill (BG/EN).
- `shared__tilt.js`: 3D cards. On desktop they tilt toward the pointer with a glare; on phones they "drum-roll" on scroll and follow the phone tilt.

## 1. Architecture (source → single-file HTML output)
```
src/
  index.html  balancer.html  polygon-editor.html  maze.html
  fx/
    fx.css               design tokens per variant, top bar, switcher, tilt/glare, tilt-ask pill, fallbacks
    orient.js            from shared__orient.js
    tilt.js              from shared__tilt.js, selector `.fx-card`
    gl-blueprint.js      from variant A
    gl-liquid.js         from variant B
    gl-icons.js          from variant C
    fx-manager.js        switcher + lifecycle
build.mjs                Node, zero dependencies
```
- In each `src/*.html`, mark the includes with `<!-- @inline fx/fx.css -->` / `<!-- @inline fx/xxx.js -->`. `build.mjs` replaces every marker with an inline `<style>` / `<script>`, writes the result to `dist/`, and fails loudly if any marker or any local `src=`/`href=` to `.js`/`.css` is left. External CDNs (Google Fonts, Leaflet) are allowed.
- Copy my existing three apps into `src/` and upgrade them there. Keep ALL their current functionality working; leave the originals at the root untouched.

## 2. Variant lifecycle (the important engineering part)
- Refactor each reference IIFE into `RadoFX.register('blueprint'|'liquid'|'icons', { mount(), unmount() })`.
- Only ONE WebGL context may exist at a time. `unmount()` must cancel rAF, remove every listener (route all `addEventListener` calls through one `AbortController` signal), call `WEBGL_lose_context.loseContext()`, remove the canvas and remove `html.webgl`.
- `fx-manager.js`: sets `html[data-fx="…"]`, mounts the chosen variant, and crossfades between variants (canvas opacity 0→1, 400ms). Choice is saved in localStorage (`rado-fx`, try/catch). Page defaults when nothing is saved: index → blueprint, balancer → liquid, polygon-editor → blueprint, maze → icons.
- Keep every performance rule from the references: DPR cap, reduced internal resolution where the reference does it, ~30 fps cap, redraw only when something moves, pause on `visibilitychange`, `webglcontextlost` fallback, `prefers-reduced-motion` → a static frame and no tilt. Without WebGL the page must still look designed (CSS fallback per variant: blueprint grid, soft radial blobs, dotted icon grid).
- The canvas is `position:fixed; inset:0; z-index:-1; pointer-events:none`. It must never block clicks, map dragging or maze painting.

## 3. UX/UI: world-class, light themes only
- Each variant re-themes the whole UI through CSS custom properties on `html[data-fx]` (surface, ink, accent, muted, border, shadow, font roles). Switching variant re-skins everything smoothly (transition colors 400ms).
- Sticky glass top bar (`backdrop-filter: blur(14px) saturate(1.4)`, semi-transparent surface) containing:
  - a logo/wordmark "Rado · Arrays Lab" and nav links to the 4 pages (active state)
  - a segmented control for the variant: BG «Чертеж / Течност / Икони», EN «Blueprint / Liquid / Icons». Use `role="radiogroup"` with arrow-key navigation and a sliding active indicator
  - a «Червен химикал / Red pen» switch (`role="switch"`), visible only in Blueprint
  - a BG/EN language toggle. Use the same pattern as my sites: `<span lang="bg">` / `<span lang="en">` pairs, `html[lang]` switching, saved in localStorage, BG default
  - on mobile everything collapses into a bottom sheet menu
- `index.html` (hub): an editorial hero with a big confident heading, a one-line subtitle, and an animated text reveal (respect reduced motion). Below it, 3 large `.fx-card` cards for the apps, each with a live mini-preview drawn in SVG/CSS, a title, a 1-line description and an arrow. Then a small "How it works" strip about arrays (3 items) and a footer: «Радослав Чакъров · Aerial videography enthusiast» + GitHub link github.com/waitingboy-collab.
- App pages: app panels are `.fx-card` glass sheets (tilt only on the small info cards, NOT on the interactive working area: the map, the maze grid and the scale stay flat and stable). Clear hierarchy, 8px spacing scale, fluid type with `clamp()`, generous whitespace, refined micro-interactions (button press scale .97, focus rings, hover lift), tabular numbers for numeric data.
  - balancer: the scale gets a polished SVG look (beam, pivot, two pans) with spring physics on tilt. Add a sum badge per side and a "Balanced ✓" celebration state.
  - polygon-editor: Leaflet map with a light tile style (CARTO Positron). Points/tabs/tables live in a side panel (bottom sheet on mobile). Marker colors follow the active variant's accent; inside points use a green that passes AA, outside points use the variant's red.
  - maze: cells styled to match the variant (blueprint = drafting squares, liquid = soft rounded, icons = app-icon tiles). The BFS path animates step by step with arrows.
- Accessibility: WCAG AA contrast in all 3 variants, visible `:focus-visible`, a skip link, `aria-live` for results (balance state, path length, inside/outside count), every control reachable by keyboard, touch targets ≥ 44px.
- Typography: Golos Text (UI), IBM Plex Mono (numbers/code), Caveat (only for red-pen notes in Blueprint). Load with `preconnect` + `display=swap`.

## 4. Verify before you say done
1. Run `node build.mjs`. Confirm `dist/` contains exactly `index.html, balancer.html, polygon-editor.html, maze.html` and nothing else.
2. Serve `dist/` (`npx serve dist`) and open each page. Confirm: no console errors; switching variants 10× in a row does not leak WebGL contexts (log the active context count); all original app functions still work; reduced-motion mode works; the mobile layout works at 375px.
3. Finish with a short table: page → default variant → checks passed (yes/no) → anything I must look at.
~~~~

</details>

### Step 3: Deploy to Netlify

The last prompt adds a guard script so that only the 4 HTML files can ever be published, and a draft deploy that I checked before approving production.

<details>
<summary>Prompt 3: Netlify deploy (<code>PROMPT-2-netlify-deploy.md</code>)</summary>

~~~~text
Deploy my Arrays Lab mini-site to Netlify. Rule: ONLY the 4 HTML files may be published. No .js, .css, .md, reference files, Judge task files or source folders.

## 1. Build and guard
1. Run `node build.mjs` to produce a fresh `dist/`.
2. Add a guard script `check-dist.mjs` (Node, no dependencies) and run it. It must fail and print the reason if:
   - `dist/` contains anything other than `index.html`, `balancer.html`, `polygon-editor.html`, `maze.html` (no subfolders, no other extensions);
   - any HTML still references a local file through `src="…"` or `href="…"` that is not a page link (`*.html`), an anchor (`#…`) or an external `https://` URL;
   - any `<!-- @inline` marker is left.
3. Check that every nav link between the pages works from `dist/` (relative links, e.g. `balancer.html`).

## 2. Netlify config
Create `netlify.toml` in the project root (it configures Netlify; it is not published):
```toml
[build]
  publish = "dist"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    X-Frame-Options = "DENY"
    Cache-Control = "public, max-age=0, must-revalidate"
```

## 3. Deploy with the Netlify CLI (non-interactive)
Use `npx netlify-cli@latest` so nothing needs a global install.
1. `npx netlify-cli@latest status`. If I am not logged in, STOP and tell me to run `npx netlify-cli@latest login` myself (it opens the browser). Never ask me for a token and never write a token into any file.
2. Create the site once: `npx netlify-cli@latest sites:create --name rado-arrays-lab`. If the name is taken, try `rado-arrays-lab-webgl`. If it asks for a team, show me the options and wait.
3. Link this folder: `npx netlify-cli@latest link --name <site-name>`.
4. Draft deploy first: `npx netlify-cli@latest deploy --dir=dist --no-build --json`. Give me the draft URL and wait for my "ok".
5. Only after my ok: `npx netlify-cli@latest deploy --dir=dist --no-build --prod --json`.
6. Read the `--json` output and confirm the uploaded file list = exactly the 4 HTML files.

## 4. Git hygiene
Add `.netlify/` and `dist/` to `.gitignore`.

## 5. Report
Give me the live URL, the 4 page URLs, and one line saying the deploy contains only the 4 HTML files. For later updates, the command is `node build.mjs && node check-dist.mjs && npx netlify-cli@latest deploy --dir=dist --no-build --prod`.
~~~~

</details>

---

Радослав Чакъров · Aerial videography enthusiast · [github.com/waitingboy-collab](https://github.com/waitingboy-collab)
