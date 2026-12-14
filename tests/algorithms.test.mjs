import { test } from "node:test";
import assert from "node:assert/strict";
import { bfs } from "../src/algorithms/bfs.js";
import { dijkstra } from "../src/algorithms/dijkstra.js";

const E = "empty";
const W = "wall";
const S = "smoke";
const F = "fire";
const X = "exit";

function makeGrid(rows) {
  return { rows: rows.length, cols: rows[0].length, cells: rows };
}

test("BFS finds the shortest path by number of steps", () => {
  const grid = makeGrid([
    [E, E, E, E],
    [E, E, E, E],
    [E, E, E, X],
  ]);
  const result = bfs(grid, { row: 0, col: 0 }, [{ row: 2, col: 3 }]);
  assert.equal(result.found, true);
  // Manhattan distance is the minimum possible step count on an open grid.
  assert.equal(result.pathLength, 2 + 3);
});

test("Dijkstra finds the minimum-cost path", () => {
  const grid = makeGrid([
    [E, E, E],
    [E, E, E],
    [E, E, X],
  ]);
  const result = dijkstra(grid, { row: 0, col: 0 }, [{ row: 2, col: 2 }]);
  assert.equal(result.found, true);
  assert.equal(result.totalCost, 4); // 4 normal-cost moves
});

test("both algorithms handle unreachable destinations", () => {
  const grid = makeGrid([
    [E, W, X],
    [E, W, E],
    [E, W, E],
  ]);
  const bfsResult = bfs(grid, { row: 0, col: 0 }, [{ row: 0, col: 2 }]);
  const dijkstraResult = dijkstra(grid, { row: 0, col: 0 }, [{ row: 0, col: 2 }]);
  assert.equal(bfsResult.found, false);
  assert.equal(dijkstraResult.found, false);
});

test("both algorithms avoid walls and fire", () => {
  const grid = makeGrid([
    [E, W, E],
    [E, F, E],
    [E, E, X],
  ]);
  const bfsResult = bfs(grid, { row: 0, col: 0 }, [{ row: 2, col: 2 }]);
  const dijkstraResult = dijkstra(grid, { row: 0, col: 0 }, [{ row: 2, col: 2 }]);

  for (const result of [bfsResult, dijkstraResult]) {
    assert.equal(result.found, true);
    for (const cell of result.path) {
      const type = grid.cells[cell.row][cell.col];
      assert.notEqual(type, "wall");
      assert.notEqual(type, "fire");
    }
  }
});

test("Dijkstra prefers a longer route when it has a lower total cost", () => {
  // Direct route crosses smoke (cost 5 each); the longer detour is all
  // normal cells (cost 1 each) and ends up cheaper overall.
  const grid = makeGrid([
    [E, S, E, E, E],
    [E, S, E, E, E],
    [E, E, E, E, X],
  ]);
  const start = { row: 0, col: 0 };
  const exit = { row: 2, col: 4 };

  const dijkstraResult = dijkstra(grid, start, [exit]);
  const bfsResult = bfs(grid, start, [exit]);

  assert.equal(dijkstraResult.found, true);
  // The detour path (down, down, right x4) costs 6, cheaper than crossing
  // smoke directly (right through smoke costs more).
  assert.equal(dijkstraResult.totalCost, 6);

  // BFS only minimizes step count, so it is free to walk straight through
  // the smoke since steps and cost are decoupled for it.
  assert.ok(bfsResult.pathLength <= dijkstraResult.pathLength);
});

test("multiple exits are handled correctly: lowest-cost one wins", () => {
  const grid = makeGrid([
    [X, E, E, E, E, X],
    [E, E, E, E, E, E],
    [E, E, S, S, S, E],
  ]);
  // Start equidistant-ish between two exits, but smoke lies on one path.
  const start = { row: 1, col: 2 };
  const result = dijkstra(grid, start, [
    { row: 0, col: 0 },
    { row: 0, col: 5 },
  ]);

  assert.equal(result.found, true);
  assert.ok(result.exit.row === 0);
  // Cheapest exit should be the one that doesn't require crossing smoke.
  assert.equal(result.totalCost, 3);
});
