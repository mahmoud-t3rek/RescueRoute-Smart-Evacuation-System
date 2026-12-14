// Grid data model: a 12x12 matrix of cell types, plus the list of people
// placed on top of it. Keeping "people" separate from "cells" means a person
// always stands on walkable ground, and placing terrain never has to guess
// what used to be under a person.

export const ROWS = 12;
export const COLS = 12;

export const CELL_TYPES = {
  EMPTY: "empty",
  WALL: "wall",
  SMOKE: "smoke",
  FIRE: "fire",
  EXIT: "exit",
};

export function createEmptyGrid() {
  const cells = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => CELL_TYPES.EMPTY));
  return { rows: ROWS, cols: COLS, cells, people: [] };
}

/**
 * Checks whether `type` can legally be placed at (row, col).
 * - Terrain (wall/smoke/fire) cannot overwrite an exit.
 * - Terrain cannot be placed on a cell that currently has a person.
 * - An exit cannot be placed where a person currently stands.
 */
export function canPlace(grid, type, row, col) {
  if (row < 0 || row >= grid.rows || col < 0 || col >= grid.cols) return false;

  const currentType = grid.cells[row][col];
  const hasPerson = grid.people.some((p) => p.row === row && p.col === col);

  if (type === CELL_TYPES.WALL || type === CELL_TYPES.FIRE || type === CELL_TYPES.SMOKE) {
    if (currentType === CELL_TYPES.EXIT) return false;
    if (hasPerson) return false;
  }

  if (type === CELL_TYPES.EXIT && hasPerson) return false;

  if (type === "person") {
    if (currentType === CELL_TYPES.WALL || currentType === CELL_TYPES.FIRE) return false;
  }

  return true;
}

export function setCellType(grid, type, row, col) {
  if (!canPlace(grid, type, row, col)) return false;
  grid.cells[row][col] = type;
  return true;
}

export function addPerson(grid, row, col) {
  if (!canPlace(grid, "person", row, col)) return false;
  if (grid.people.some((p) => p.row === row && p.col === col)) return false;
  grid.people.push({ id: `p${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, row, col, status: "waiting" });
  return true;
}

export function eraseCell(grid, row, col) {
  grid.people = grid.people.filter((p) => !(p.row === row && p.col === col));
  grid.cells[row][col] = CELL_TYPES.EMPTY;
}

export function getExits(grid) {
  const exits = [];
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      if (grid.cells[r][c] === CELL_TYPES.EXIT) exits.push({ row: r, col: c });
    }
  }
  return exits;
}

export function clearGrid(grid) {
  for (let r = 0; r < grid.rows; r++) {
    for (let c = 0; c < grid.cols; c++) {
      grid.cells[r][c] = CELL_TYPES.EMPTY;
    }
  }
  grid.people = [];
}

/**
 * The default scenario shown when the app first opens:
 * 5 people, 2 exits, several walls, a small fire zone, several smoke cells.
 */
export function loadDefaultScenario() {
  const grid = createEmptyGrid();

  // Exits: one top-right corner, one bottom-left corner.
  setCellType(grid, CELL_TYPES.EXIT, 0, 11);
  setCellType(grid, CELL_TYPES.EXIT, 11, 0);

  // Walls forming simple room dividers.
  const walls = [
    [3, 1], [3, 2], [3, 3], [3, 4], [3, 5],
    [6, 6], [6, 7], [6, 8], [6, 9],
    [8, 2], [8, 3], [8, 4],
    [1, 8], [2, 8], [3, 8],
  ];
  for (const [r, c] of walls) setCellType(grid, CELL_TYPES.WALL, r, c);

  // Small fire zone (blocked).
  const fire = [
    [5, 9], [5, 10], [6, 10],
  ];
  for (const [r, c] of fire) setCellType(grid, CELL_TYPES.FIRE, r, c);

  // Smoke zones (walkable but costly for Dijkstra).
  const smoke = [
    [4, 9], [4, 10], [4, 11], [6, 1], [6, 2], [7, 1],
    [9, 7], [9, 8], [10, 7],
  ];
  for (const [r, c] of smoke) setCellType(grid, CELL_TYPES.SMOKE, r, c);

  // 5 people spread around the building.
  const people = [
    [1, 1], [2, 5], [5, 3], [9, 10], [10, 4],
  ];
  for (const [r, c] of people) addPerson(grid, r, c);

  return grid;
}
