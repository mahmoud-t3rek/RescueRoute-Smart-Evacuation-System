// Evacuation simulation: computes each person's best (Dijkstra) route to the
// lowest-cost reachable exit, then animates everyone walking their path one
// grid cell at a time.

import { dijkstra } from "../algorithms/dijkstra.js";
import { getExits } from "./grid.js";

export const PERSON_STATUS = {
  WAITING: "waiting",
  MOVING: "moving",
  EVACUATED: "evacuated",
  UNREACHABLE: "unreachable",
};

export function createSimulation(grid, { onTick } = {}) {
  let timer = null;
  let running = false;
  let walkers = []; // { person, path, step }
  let startPositions = new Map();

  function planRoutes() {
    startPositions = new Map(grid.people.map((p) => [p.id, { row: p.row, col: p.col }]));
    const exits = getExits(grid);
    walkers = grid.people.map((person) => {
      const result = dijkstra(grid, { row: person.row, col: person.col }, exits);
      if (result.found) {
        person.status = PERSON_STATUS.MOVING;
        return { person, path: result.path, step: 0, cost: result.totalCost };
      }
      person.status = PERSON_STATUS.UNREACHABLE;
      return { person, path: [], step: 0, cost: 0 };
    });
    return walkers;
  }

  function tick() {
    let anyMoving = false;
    for (const walker of walkers) {
      if (walker.person.status !== PERSON_STATUS.MOVING) continue;
      if (walker.step >= walker.path.length - 1) {
        walker.person.status = PERSON_STATUS.EVACUATED;
        continue;
      }
      walker.step += 1;
      const cell = walker.path[walker.step];
      walker.person.row = cell.row;
      walker.person.col = cell.col;
      anyMoving = true;
    }
    if (onTick) onTick(getStats());
    if (!anyMoving) {
      stop();
    }
  }

  function getStats() {
    const total = grid.people.length;
    let evacuated = 0;
    let unreachable = 0;
    for (const p of grid.people) {
      if (p.status === PERSON_STATUS.EVACUATED) evacuated++;
      if (p.status === PERSON_STATUS.UNREACHABLE) unreachable++;
    }
    return {
      total,
      evacuated,
      unreachable,
      remaining: total - evacuated - unreachable,
    };
  }

  function start() {
    if (running) return;
    if (walkers.length === 0) planRoutes();
    running = true;
    timer = setInterval(tick, 400);
  }

  function pause() {
    running = false;
    if (timer) clearInterval(timer);
    timer = null;
  }

  function stop() {
    pause();
  }

  function reset() {
    pause();
    for (const p of grid.people) {
      const original = startPositions.get(p.id);
      if (original) {
        p.row = original.row;
        p.col = original.col;
      }
      p.status = PERSON_STATUS.WAITING;
    }
    walkers = [];
  }

  return {
    planRoutes,
    start,
    pause,
    reset,
    getStats,
    isRunning: () => running,
  };
}
