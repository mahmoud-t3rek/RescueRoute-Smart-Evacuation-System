# SafeExit – Emergency Evacuation Simulator

An interactive simulation of a single-floor building evacuation, built to
demonstrate and compare two classic pathfinding algorithms: **BFS** and
**Dijkstra**.

## 1. Overview

SafeExit models a 12×12 building floor as a grid. The user can draw walls,
smoke zones, fire zones, emergency exits, and place people who need to
evacuate. The app shows **two full-size maps side by side** — one for BFS,
one for Dijkstra — both editing the same shared building, so drawing on
either one updates both instantly. Running the comparison highlights each
algorithm's own route on its own map and reports its real, measured stats.
Clicking "Start Evacuation" computes each person's best (Dijkstra) route and
animates everyone walking to safety on both maps at once.

## 2. Problem being solved

During an emergency, not every path out of a building is equally safe or
equally fast. Some paths are short but pass through smoke (slow, dangerous);
others are longer but clear. The project answers two related questions:

1. **What is the fewest number of steps** to reach an exit? (BFS)
2. **What is the safest/cheapest route**, accounting for the extra risk of
   walking through smoke? (Dijkstra)

## 3. Algorithms used

Both algorithms are implemented from scratch in vanilla JavaScript
(`src/algorithms/bfs.js`, `src/algorithms/dijkstra.js`) and operate on the
exact same grid and starting position.

### BFS (Breadth-First Search)

BFS explores the grid outward, one "ring" of distance at a time, using a
queue. Because every walkable cell (including smoke) is treated as equally
costly, the first time BFS reaches an exit, that is guaranteed to be the path
with the **fewest number of steps**. BFS does not know or care that smoke is
dangerous — it just counts moves.

- Blocked cells: walls, fire.
- Walkable cells: empty, smoke (same cost as empty).

### Dijkstra's Algorithm

Dijkstra also explores outward from the start, but instead of a plain queue
it uses a **priority queue (min-heap)** ordered by total accumulated cost.
Each cell has a cost to step into:

- Empty cell: cost `1`
- Smoke cell: cost `5` (dangerous, but not deadly — still walkable)
- Wall / fire: blocked (infinite cost, never entered)

Because the priority queue always expands the cheapest known node next, the
**first exit popped from the queue is guaranteed to be the lowest-total-cost
reachable exit** — even if a cheaper exit is physically farther away in
number of steps. This is what lets Dijkstra correctly prefer a longer route
that avoids smoke over a shorter route that goes through it.

### BFS vs Dijkstra — the key difference

| | BFS | Dijkstra |
|---|---|---|
| Optimizes for | Fewest steps | Lowest total cost |
| Smoke cost | Same as empty cell | 5x an empty cell |
| Can it prefer a longer path? | No | Yes, if it's cheaper |
| Data structure | Simple queue | Priority queue (min-heap) |

Both algorithms:
- Treat walls and fire as impassable.
- Support multiple exits and automatically pick the best reachable one.
- Report actual, measured statistics — visited cell count, path length,
  total cost, and execution time (via `performance.now()`) — never
  hardcoded numbers.

## 4. Project structure

```
safexit/
├── index.html              # App shell + layout
├── package.json            # Test script
├── README.md
├── assets/css/style.css    # Styling (RTL, Cairo font, olive/green theme)
├── src/
│   ├── algorithms/
│   │   ├── bfs.js           # BFS pathfinding
│   │   └── dijkstra.js      # Dijkstra pathfinding (min-heap based)
│   ├── core/
│   │   ├── grid.js          # Grid model, placement rules, default scenario
│   │   └── simulation.js    # Route planning + evacuation animation loop
│   ├── ui/
│   │   └── renderer.js      # DOM rendering + draw/drag interactions
│   └── main.js              # Wires UI events to grid/simulation/algorithms
└── tests/
    └── algorithms.test.mjs  # Automated tests (Node's built-in test runner)
```

Algorithm logic is fully decoupled from rendering: `bfs.js` and `dijkstra.js`
only depend on a plain `{ rows, cols, cells }` object and plain
`{ row, col }` points, which is what makes them directly unit-testable.

## 5. How to run the project

No build step or server is required — it's plain HTML/CSS/JS with ES
modules. Because browsers block `fetch`/module loading from `file://` URLs,
serve the folder with any static server, for example:

```bash
cd safexit
npx serve .
# or
python -m http.server 8000
```

Then open the printed local URL (e.g. `http://localhost:3000` or
`http://localhost:8000`) in a browser.

## 6. How to run the tests

```bash
cd safexit
npm test
# or directly:
node --test tests/algorithms.test.mjs
```

The tests cover:
- BFS finding the shortest path by step count.
- Dijkstra finding the minimum-cost path.
- Both algorithms correctly reporting unreachable destinations.
- Both algorithms avoiding walls and fire.
- Dijkstra preferring a longer, cheaper route over a shorter, smoke-filled one.
- Multiple exits being handled correctly (lowest-cost reachable exit wins).

## 7. Controls

**Editing toolbar** (click a tool, then click or click-and-drag on *either*
map — both stay in sync since they share the same building):

| Tool | Effect |
|---|---|
| 🧱 Wall | Impassable obstacle |
| 💨 Smoke | Walkable but costly for Dijkstra (cost 5) |
| 🔥 Fire | Impassable, dangerous |
| 🧍 Person | Places someone who needs to evacuate |
| 🚪 Exit | Marks an emergency exit |
| 🧹 Eraser | Clears a cell back to empty |

Invalid placements are blocked automatically — for example, you cannot draw
a wall over an existing exit, or place terrain on top of a person.

**Action buttons:**

- **▶ Start Evacuation** – Computes each person's best (Dijkstra) route to
  their closest-by-cost exit and animates everyone walking it on both maps.
- **⏸ Pause** – Freezes the animation in place.
- **⟲ Reset** – Stops the simulation and returns everyone to their starting
  position.
- **⚖ Run Comparison** – Runs BFS and Dijkstra from the first person's
  current position, highlights each algorithm's route on its own map, and
  fills in its stats panel (visited cells / path length / total cost /
  execution time).
- **📂 Default Scenario** – Reloads the built-in scenario (5 people, 2
  exits, walls, a fire zone, several smoke patches).
- **🗑 Clear Map** – Empties the entire grid.

**Statistics panel** shows total/evacuated/remaining/unreachable people,
updated live as the simulation runs. People are drawn as a small two-tone
figure (head + body) colored by status: olive = waiting, blue = moving,
grey = evacuated, red = unreachable.
