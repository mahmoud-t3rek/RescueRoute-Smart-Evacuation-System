// BFS (Breadth-First Search) — finds the path with the fewest number of steps.
// All walkable cells (empty + smoke) cost the same. Walls and fire are blocked.

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

function isBlocked(cellType) {
  return cellType === "wall" || cellType === "fire";
}

function key(row, col) {
  return `${row},${col}`;
}

/**
 * @param {{rows:number, cols:number, cells:string[][]}} grid
 * @param {{row:number, col:number}} start
 * @param {Array<{row:number, col:number}>} exits
 */
export function bfs(grid, start, exits) {
  const t0 = performance.now();

  const exitKeys = new Set(exits.map((e) => key(e.row, e.col)));
  const visited = new Set([key(start.row, start.col)]);
  const parent = new Map();
  const queue = [start];
  let head = 0;
  let foundExit = null;

  if (exitKeys.has(key(start.row, start.col))) {
    foundExit = start;
  }

  while (head < queue.length && !foundExit) {
    const current = queue[head++];

    for (const [dr, dc] of DIRS) {
      const row = current.row + dr;
      const col = current.col + dc;
      if (row < 0 || row >= grid.rows || col < 0 || col >= grid.cols) continue;

      const k = key(row, col);
      if (visited.has(k)) continue;
      if (isBlocked(grid.cells[row][col])) continue;

      visited.add(k);
      parent.set(k, current);
      const node = { row, col };
      queue.push(node);

      if (exitKeys.has(k)) {
        foundExit = node;
        break;
      }
    }
  }

  const t1 = performance.now();

  if (!foundExit) {
    return {
      found: false,
      path: [],
      exit: null,
      visitedCount: visited.size,
      pathLength: 0,
      totalCost: 0,
      timeMs: t1 - t0,
    };
  }

  const path = [];
  let node = foundExit;
  while (node) {
    path.unshift(node);
    node = parent.get(key(node.row, node.col));
  }

  return {
    found: true,
    path,
    exit: foundExit,
    visitedCount: visited.size,
    pathLength: path.length - 1,
    totalCost: path.length - 1,
    timeMs: t1 - t0,
  };
}
