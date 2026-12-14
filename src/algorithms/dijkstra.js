// Dijkstra's algorithm — finds the path with the minimum total movement cost.
// Normal cell cost = 1, smoke cell cost = 5. Walls and fire are blocked.
// Supports multiple exits: stops at the first exit popped from the priority
// queue, which is guaranteed to be the lowest-cost reachable exit.

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const CELL_COST = {
  empty: 1,
  smoke: 5,
  exit: 1,
};

function isBlocked(cellType) {
  return cellType === "wall" || cellType === "fire";
}

function cellCost(cellType) {
  return CELL_COST[cellType] ?? 1;
}

function key(row, col) {
  return `${row},${col}`;
}

/**
 * Minimal binary heap priority queue, enough for a 12x12 grid.
 */
class MinHeap {
  constructor() {
    this.items = [];
  }
  get size() {
    return this.items.length;
  }
  push(item) {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.items[parent].dist <= this.items[i].dist) break;
      [this.items[parent], this.items[i]] = [this.items[i], this.items[parent]];
      i = parent;
    }
  }
  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        let smallest = i;
        if (left < this.items.length && this.items[left].dist < this.items[smallest].dist) smallest = left;
        if (right < this.items.length && this.items[right].dist < this.items[smallest].dist) smallest = right;
        if (smallest === i) break;
        [this.items[smallest], this.items[i]] = [this.items[i], this.items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

/**
 * @param {{rows:number, cols:number, cells:string[][]}} grid
 * @param {{row:number, col:number}} start
 * @param {Array<{row:number, col:number}>} exits
 */
export function dijkstra(grid, start, exits) {
  const t0 = performance.now();

  const exitKeys = new Set(exits.map((e) => key(e.row, e.col)));
  const dist = new Map();
  const parent = new Map();
  const finalized = new Set();
  const heap = new MinHeap();

  const startKey = key(start.row, start.col);
  dist.set(startKey, 0);
  heap.push({ row: start.row, col: start.col, dist: 0 });

  let foundExit = null;
  let foundCost = 0;

  while (heap.size > 0) {
    const current = heap.pop();
    const k = key(current.row, current.col);
    if (finalized.has(k)) continue;
    finalized.add(k);

    if (exitKeys.has(k)) {
      foundExit = { row: current.row, col: current.col };
      foundCost = current.dist;
      break;
    }

    for (const [dr, dc] of DIRS) {
      const row = current.row + dr;
      const col = current.col + dc;
      if (row < 0 || row >= grid.rows || col < 0 || col >= grid.cols) continue;

      const neighborType = grid.cells[row][col];
      if (isBlocked(neighborType)) continue;

      const nk = key(row, col);
      if (finalized.has(nk)) continue;

      const newDist = current.dist + cellCost(neighborType);
      if (!dist.has(nk) || newDist < dist.get(nk)) {
        dist.set(nk, newDist);
        parent.set(nk, { row: current.row, col: current.col });
        heap.push({ row, col, dist: newDist });
      }
    }
  }

  const t1 = performance.now();

  if (!foundExit) {
    return {
      found: false,
      path: [],
      exit: null,
      visitedCount: finalized.size,
      pathLength: 0,
      totalCost: 0,
      timeMs: t1 - t0,
    };
  }

  const path = [];
  let node = foundExit;
  while (node) {
    path.unshift(node);
    const nk = key(node.row, node.col);
    node = nk === startKey ? null : parent.get(nk);
  }

  return {
    found: true,
    path,
    exit: foundExit,
    visitedCount: finalized.size,
    pathLength: path.length - 1,
    totalCost: foundCost,
    timeMs: t1 - t0,
  };
}
