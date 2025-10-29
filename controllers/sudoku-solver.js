class SudokuSolver {
  validate(puzzleString) {
    if (typeof puzzleString !== 'string') return { valid: false, error: 'Required field missing' };
    if (puzzleString.length !== 81) return { valid: false, error: 'Expected puzzle to be 81 characters long' };
    if (/[^1-9\.]/.test(puzzleString)) return { valid: false, error: 'Invalid characters in puzzle' };
    return { valid: true };
  }

  // helpers
  _toGrid(puzzleString) {
    const grid = [];
    for (let i = 0; i < 81; i += 9) grid.push(puzzleString.slice(i, i + 9).split(''));
    return grid;
  }

  _regionTopLeft(row, col) {
    return [Math.floor(row / 3) * 3, Math.floor(col / 3) * 3];
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const grid = this._toGrid(puzzleString);

    if (!this._validGridState(grid)) return { error: 'Puzzle cannot be solved' };
    const r = row; // 0-8
    const c = column; // 0-8
    for (let j = 0; j < 9; j++) {
      if (j === c) continue;
      if (grid[r][j] === String(value)) return false;
    }
    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    const grid = this._toGrid(puzzleString);

    if (!this._validGridState(grid)) return { error: 'Puzzle cannot be solved' };
    const r = row;
    const c = column;
    for (let i = 0; i < 9; i++) {
      if (i === r) continue;
      if (grid[i][c] === String(value)) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const grid = this._toGrid(puzzleString);

    if (!this._validGridState(grid)) return { error: 'Puzzle cannot be solved' };
    const r = row;
    const c = column;
    const [rs, cs] = this._regionTopLeft(r, c);
    for (let i = rs; i < rs + 3; i++) {
      for (let j = cs; j < cs + 3; j++) {
        if (i === r && j === c) continue;
        if (grid[i][j] === String(value)) return false;
      }
    }
    return true;
  }


  _validGridState(grid){
    // check rows
    for (let r=0;r<9;r++){
      const seen = new Set();
      for (let c=0;c<9;c++){
        const ch = grid[r][c];
        if (ch === '.') continue;
        if (seen.has(ch)) return false;
        seen.add(ch);
      }
    }
    // check cols
    for (let c=0;c<9;c++){
      const seen = new Set();
      for (let r=0;r<9;r++){
        const ch = grid[r][c];
        if (ch === '.') continue;
        if (seen.has(ch)) return false;
        seen.add(ch);
      }
    }
    // check regions
    for (let rs=0; rs<9; rs+=3){
      for (let cs=0; cs<9; cs+=3){
        const seen = new Set();
        for (let i=rs;i<rs+3;i++){
          for (let j=cs;j<cs+3;j++){
            const ch = grid[i][j];
            if (ch === '.') continue;
            if (seen.has(ch)) return false;
            seen.add(ch);
          }
        }
      }
    }
    return true;
  }

  solve(puzzleString) {
    const val = this.validate(puzzleString);
    if (!val.valid) return { error: val.error };

    const grid = this._toGrid(puzzleString);

    if (!this._validGridState(grid)) return { error: 'Puzzle cannot be solved' };

    const canPlace = (r, c, v) => {
      // check against current grid
      for (let j = 0; j < 9; j++) if (grid[r][j] === String(v)) return false;
      for (let i = 0; i < 9; i++) if (grid[i][c] === String(v)) return false;
      const [rs, cs] = this._regionTopLeft(r, c);
      for (let i = rs; i < rs + 3; i++) {
        for (let j = cs; j < cs + 3; j++) {
          if (grid[i][j] === String(v)) return false;
        }
      }
      return true;
    };

    const findEmpty = () => {
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (grid[i][j] === '.') return [i, j];
        }
      }
      return null;
    };

    const backtrack = () => {
      const spot = findEmpty();
      if (!spot) return true;
      const [r, c] = spot;
      for (let v = 1; v <= 9; v++) {
        if (canPlace(r, c, v)) {
          grid[r][c] = String(v);
          if (backtrack()) return true;
          grid[r][c] = '.';
        }
      }
      return false;
    };

    const ok = backtrack();
    if (!ok) return { error: 'Puzzle cannot be solved' };
    return { solution: grid.map(row => row.join('')).join('') };
  }
}

module.exports = SudokuSolver;