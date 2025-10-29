const chai = require('chai');
const assert = chai.assert;
const SudokuSolver = require('../controllers/sudoku-solver.js');
const solver = new SudokuSolver();

suite('Unit Tests', () => {
  const valid = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
  const validSolved = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';

  test('Logic handles a valid puzzle string of 81 characters', () => {
    const res = solver.validate(valid);
    assert.isTrue(res.valid);
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
    const res = solver.validate(valid.replace('1', 'A'));
    assert.isFalse(res.valid);
    assert.equal(res.error, 'Invalid characters in puzzle');
  });

  test('Logic handles a puzzle string that is not 81 characters in length', () => {
    const res = solver.validate(valid.slice(0, -1));
    assert.isFalse(res.valid);
    assert.equal(res.error, 'Expected puzzle to be 81 characters long');
  });

  test('Logic handles a valid row placement', () => {
    assert.isTrue(solver.checkRowPlacement(valid, 0, 1, '3'));
  });

  test('Logic handles an invalid row placement', () => {
    assert.isFalse(solver.checkRowPlacement(valid, 0, 1, '1'));
  });

  test('Logic handles a valid column placement', () => {
    assert.isTrue(solver.checkColPlacement(valid, 0, 1, '3'));
  });

  test('Logic handles an invalid column placement', () => {
    assert.isFalse(solver.checkColPlacement(valid, 0, 1, '6'));
  });

  test('Logic handles a valid region (3x3 grid) placement', () => {
    assert.isTrue(solver.checkRegionPlacement(valid, 0, 1, '3'));
  });

  test('Logic handles an invalid region (3x3 grid) placement', () => {
    assert.isFalse(solver.checkRegionPlacement(valid, 0, 1, '5'));
  });

  test('Valid puzzle strings pass the solver', () => {
    const out = solver.solve(valid);
    assert.notProperty(out, 'error');
    assert.property(out, 'solution');
    assert.equal(out.solution.length, 81);
  });

  test('Invalid puzzle strings fail the solver', () => {
    const out = solver.solve(valid.replace('1', 'X'));
    assert.property(out, 'error');
    assert.equal(out.error, 'Invalid characters in puzzle');
  });

  test('Solver returns the expected solution for an incomplete puzzle', () => {
    const out = solver.solve(valid);
    assert.equal(out.solution, validSolved);
  });
});