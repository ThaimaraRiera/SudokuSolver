'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');
const solver = new SudokuSolver();

function parseCoord(coordinate) {
  if (typeof coordinate !== 'string' || coordinate.length < 2 || coordinate.length > 3) return null;
  const rowChar = coordinate[0].toUpperCase();
  const colStr = coordinate.slice(1);
  if (!/[A-I]/.test(rowChar)) return null;
  if (!/^[1-9]$/.test(colStr)) return null;
  const row = rowChar.charCodeAt(0) - 'A'.charCodeAt(0);
  const col = parseInt(colStr, 10) - 1;
  return { row, col };
}

module.exports = function (app) {
  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body || {};
    if (puzzle === undefined || coordinate === undefined || value === undefined) {
      return res.json({ error: 'Required field(s) missing' });
    }

    const v = solver.validate(puzzle);
    if (!v.valid) return res.json({ error: v.error });

    if (!/^[1-9]$/.test(String(value))) return res.json({ error: 'Invalid value' });

    const parsed = parseCoord(coordinate);
    if (!parsed) return res.json({ error: 'Invalid coordinate' });
    const { row, col } = parsed;

    const currentChar = puzzle[row * 9 + col];
    const base = puzzle.split('');
    base[row * 9 + col] = '.'; // ignore current value for conflict checks
    const baseStr = base.join('');

    const conflicts = [];
    if (!solver.checkRowPlacement(baseStr, row, col, value)) conflicts.push('row');
    if (!solver.checkColPlacement(baseStr, row, col, value)) conflicts.push('column');
    if (!solver.checkRegionPlacement(baseStr, row, col, value)) conflicts.push('region');

    if (conflicts.length) return res.json({ valid: false, conflict: conflicts });
    return res.json({ valid: true });
  });

  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body || {};
    if (puzzle === undefined) return res.json({ error: 'Required field missing' });

    const out = solver.solve(puzzle);
    if (out.error) return res.json({ error: out.error });
    return res.json(out);
  });
};