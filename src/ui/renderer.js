// Rendering + DOM interaction. Keeps all document access in one place so the
// algorithm and simulation modules stay pure logic, easy to unit-test.

const CELL_LABEL = {
  wall: "جدار",
  smoke: "دخان",
  fire: "نار",
  exit: "مخرج",
};

/**
 * Renders a grid into `container`.
 * @param {{path?: Array<{row:number,col:number}>, pathClass?: string, start?: {row:number,col:number}, showPeople?: boolean}} options
 *   `path`/`pathClass` highlight one algorithm's route (e.g. "cell--path-bfs").
 *   `start` marks a single reference cell (the comparison's shared starting point).
 */
export function renderGrid(container, grid, { path = [], pathClass = null, start = null, showPeople = true } = {}) {
  container.innerHTML = "";
  container.style.setProperty("--cols", grid.cols);

  const pathKeys = new Set(path.map((c) => `${c.row},${c.col}`));

  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      const cell = document.createElement("div");
      const type = grid.cells[r][c];
      cell.className = `cell cell--${type}`;
      cell.dataset.row = String(r);
      cell.dataset.col = String(c);
      cell.title = CELL_LABEL[type] || "";

      const key = `${r},${c}`;
      if (pathClass && pathKeys.has(key)) cell.classList.add(pathClass);
      if (start && start.row === r && start.col === c) cell.classList.add("cell--start");

      container.appendChild(cell);
    }
  }

  if (showPeople) {
    for (const person of grid.people) {
      const index = person.row * grid.cols + person.col;
      const cellEl = container.children[index];
      if (!cellEl) continue;
      const marker = document.createElement("div");
      marker.className = `person person--${person.status}`;
      marker.dataset.personId = person.id;
      cellEl.appendChild(marker);
    }
  }
}

export function attachDrawHandlers(container, grid, { getTool, onChange }) {
  let drawing = false;

  function cellFromEvent(event) {
    const target = event.target.closest(".cell");
    if (!target) return null;
    return { row: Number(target.dataset.row), col: Number(target.dataset.col) };
  }

  function apply(event) {
    const pos = cellFromEvent(event);
    if (!pos) return;
    onChange(pos.row, pos.col, getTool());
  }

  container.addEventListener("mousedown", (event) => {
    drawing = true;
    apply(event);
  });
  container.addEventListener("mouseover", (event) => {
    if (drawing) apply(event);
  });
  window.addEventListener("mouseup", () => {
    drawing = false;
  });
  container.addEventListener("dragstart", (event) => event.preventDefault());
}

export function renderComparison(root, { bfs, dijkstra }) {
  const fillPanel = (el, result) => {
    if (!result) {
      el.querySelector("[data-stat='status']").textContent = "جاهز";
      el.querySelector("[data-stat='visited']").textContent = "—";
      el.querySelector("[data-stat='length']").textContent = "—";
      el.querySelector("[data-stat='cost']").textContent = "—";
      el.querySelector("[data-stat='time']").textContent = "—";
      return;
    }
    el.querySelector("[data-stat='status']").textContent = result.found ? "تم إيجاد مسار" : "لا يوجد مسار";
    el.querySelector("[data-stat='visited']").textContent = result.visitedCount;
    el.querySelector("[data-stat='length']").textContent = result.pathLength;
    el.querySelector("[data-stat='cost']").textContent = result.totalCost;
    el.querySelector("[data-stat='time']").textContent = `${result.timeMs.toFixed(3)} ms`;
  };

  fillPanel(root.querySelector("[data-panel='bfs']"), bfs);
  fillPanel(root.querySelector("[data-panel='dijkstra']"), dijkstra);
}

export function renderStats(root, stats) {
  root.querySelector("[data-stat='total']").textContent = stats.total;
  root.querySelector("[data-stat='evacuated']").textContent = stats.evacuated;
  root.querySelector("[data-stat='remaining']").textContent = stats.remaining;
  root.querySelector("[data-stat='unreachable']").textContent = stats.unreachable;
}
