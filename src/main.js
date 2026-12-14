import { loadDefaultScenario, setCellType, addPerson, eraseCell, getExits, clearGrid } from "./core/grid.js";
import { createSimulation } from "./core/simulation.js";
import { bfs } from "./algorithms/bfs.js";
import { dijkstra } from "./algorithms/dijkstra.js";
import { renderGrid, attachDrawHandlers, renderComparison, renderStats } from "./ui/renderer.js";

let grid = loadDefaultScenario();
let activeTool = "wall";
let lastPaths = { bfs: null, dijkstra: null, start: null };
let simulation = makeSimulation();

const gridBfsEl = document.getElementById("gridBfs");
const gridDijkstraEl = document.getElementById("gridDijkstra");
const statsCard = document.getElementById("statsCard");
const comparisonRoot = document.querySelector(".dual-grid-layout");
const statusPill = document.getElementById("simStatus");

function makeSimulation() {
  return createSimulation(grid, {
    onTick: (stats) => {
      renderStats(statsCard, stats);
      draw();
      if (stats.remaining === 0) {
        statusPill.textContent = "الحالة: اكتمل الإخلاء";
      }
    },
  });
}

// Both maps show the same building; only the highlighted path differs.
function draw() {
  const start = lastPaths.start;
  renderGrid(gridBfsEl, grid, { path: lastPaths.bfs?.path || [], pathClass: "cell--path-bfs", start });
  renderGrid(gridDijkstraEl, grid, { path: lastPaths.dijkstra?.path || [], pathClass: "cell--path-dijkstra", start });
}

function updateStatsDisplay() {
  renderStats(statsCard, simulation.getStats());
}

function clearComparison() {
  lastPaths = { bfs: null, dijkstra: null, start: null };
  renderComparison(comparisonRoot, { bfs: null, dijkstra: null });
}

function runComparison() {
  const exits = getExits(grid);
  const start = grid.people[0];
  if (!start || exits.length === 0) {
    clearComparison();
    draw();
    return;
  }
  const startPos = { row: start.row, col: start.col };
  const bfsResult = bfs(grid, startPos, exits);
  const dijkstraResult = dijkstra(grid, startPos, exits);
  lastPaths = { bfs: bfsResult, dijkstra: dijkstraResult, start: startPos };
  renderComparison(comparisonRoot, { bfs: bfsResult, dijkstra: dijkstraResult });
  draw();
}

function onCellEdit(row, col, tool) {
  if (tool === "eraser") {
    eraseCell(grid, row, col);
  } else if (tool === "person") {
    addPerson(grid, row, col);
  } else {
    setCellType(grid, tool, row, col);
  }
  draw();
  updateStatsDisplay();
}

function bindGridHandlers() {
  for (const el of [gridBfsEl, gridDijkstraEl]) {
    attachDrawHandlers(el, grid, {
      getTool: () => activeTool,
      onChange: onCellEdit,
    });
  }
}

function loadNewGrid(nextGrid) {
  grid = nextGrid;
  simulation = makeSimulation();
  bindGridHandlers();
  clearComparison();
  statusPill.textContent = "الحالة: جاهز";
  draw();
  updateStatsDisplay();
}

// ---------- Toolbar ----------

const toolbar = document.getElementById("toolbar");
toolbar.querySelectorAll(".tool-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTool = btn.dataset.tool;
    toolbar.querySelectorAll(".tool-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});
toolbar.querySelector("[data-tool='wall']").classList.add("active");

bindGridHandlers();

// ---------- Actions ----------

document.getElementById("btnStart").addEventListener("click", () => {
  simulation.planRoutes();
  simulation.start();
  statusPill.textContent = "الحالة: جارٍ الإخلاء";
  draw();
  updateStatsDisplay();
});

document.getElementById("btnPause").addEventListener("click", () => {
  simulation.pause();
  statusPill.textContent = "الحالة: متوقف مؤقتًا";
});

document.getElementById("btnReset").addEventListener("click", () => {
  simulation.reset();
  statusPill.textContent = "الحالة: جاهز";
  draw();
  updateStatsDisplay();
});

document.getElementById("btnLoadDefault").addEventListener("click", () => {
  loadNewGrid(loadDefaultScenario());
});

document.getElementById("btnClear").addEventListener("click", () => {
  clearGrid(grid);
  simulation.reset();
  clearComparison();
  statusPill.textContent = "الحالة: جاهز";
  draw();
  updateStatsDisplay();
});

document.getElementById("btnCompare").addEventListener("click", runComparison);

// ---------- Initial render ----------

draw();
updateStatsDisplay();
