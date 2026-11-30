# Arrays, Strings, Sets – Exercises

SoftUni "Programming Fundamentals with AI": solutions in plain JavaScript.
Tasks 1–5 are Judge tasks for Node.js. Tasks 6–8 are standalone browser apps.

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

Each app is a single self-contained `.html` file with its CSS and JS inline. Open it by double-clicking it, or right-click → *Open with* → your browser.

| # | File | What it does |
|---|------|--------------|
| 6 | `balancer.html` | Balancer visualizer with three columns: left numbers, the middle (balancer) element, and right numbers. You can add, edit and remove numbers. The weighing scale tilts toward the heavier side and shows **Balanced** when the two sums are equal. |
| 7 | `polygon-editor.html` | Leaflet + OpenStreetMap map centered on Sofia. In the **Polygon** tab, click the map to add points; each point can be removed or moved up/down, and *View as Array* shows the points as JSON with a *Copy* button. In the **Test Points** tab, click the map to add test points: green means inside the polygon, red means outside. Uses a hand-written ray-casting algorithm. *Needs an internet connection to load Leaflet and the map tiles.* |
| 8 | `maze.html` | Shortest path in a grid maze. Sliders set the width and height (5–40). Use the Wall/Start/End modes to edit the grid; you can click and drag to paint walls. *Find Path* runs BFS and shows the route as arrows along with its length, or "No path found". Also has *Clear Path*, *Clear Walls* and *Random Maze*. |
