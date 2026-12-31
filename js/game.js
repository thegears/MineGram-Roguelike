"use strict";

      /* =========================================================
         DETERMINISTIC PRNG & DATE HELPERS
         ========================================================= */
      function mulberry32(seed) {
        let a = seed >>> 0;
        return function () {
          a |= 0;
          a = (a + 0x6D2B79F5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }

      function getTodayKey() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${y}-${m}-${day}`;
      }

      function getTodayDisplay() {
        const lang = getLang();
        const months = I18N[lang].months;
        const d = new Date();
        return lang === "en" ? `${months[d.getMonth()]} ${d.getDate()}` : `${d.getDate()} ${months[d.getMonth()]}`;
      }

      function hashString(str) {
        let h = 2166136261 >>> 0;
        for (let i = 0; i < str.length; i++) {
          h ^= str.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }

      /* =========================================================
         NONOSWEEPER LOGIC, SOLVER & SEEDED GENERATOR
         ========================================================= */
      function computeRuns(boolArr) {
        const runs = [];
        let cur = 0;
        for (let i = 0; i < boolArr.length; i++) {
          if (boolArr[i]) cur++;
          else if (cur > 0) {
            runs.push(cur);
            cur = 0;
          }
        }
        if (cur > 0) runs.push(cur);
        return runs.length ? runs : [0];
      }

      function computeAdjacentCounts(grid, rows, cols) {
        const adj = Array.from({ length: rows }, () => new Int8Array(cols));
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc]) count++;
              }
            }
            adj[r][c] = count;
          }
        }
        return adj;
      }

      function solveNonogramLine(clues, known) {
        const N = known.length;
        const fullMask = (1 << N) - 1;

        if (clues.length === 1 && clues[0] === 0) {
          for (let i = 0; i < N; i++) if (known[i] === 1) return { valid: false, changed: false };
          let changed = false;
          for (let i = 0; i < N; i++) {
            if (known[i] === -1) { known[i] = 0; changed = true; }
          }
          return { valid: true, changed };
        }

        let unknownMask = 0;
        for (let i = 0; i < N; i++) {
          if (known[i] === -1) unknownMask |= (1 << i);
        }

        const kCount = clues.length;
        const minTail = new Int8Array(kCount + 1);
        for (let i = kCount - 1; i >= 0; i--) {
          minTail[i] = clues[i] + (i < kCount - 1 ? 1 + minTail[i + 1] : 0);
        }

        let allMine = fullMask;
        let allSafe = fullMask;
        let validCount = 0;
        let aborted = false;

        function dfs(idx, pos, mask) {
          if (aborted) return;
          if (idx === kCount) {
            for (let p = pos; p < N; p++) if (known[p] === 1) return;
            validCount++;
            allMine &= mask;
            allSafe &= (~mask) & fullMask;
            if (unknownMask !== 0 && ((allMine & unknownMask) === 0 && (allSafe & unknownMask) === 0)) {
              aborted = true;
            }
            return;
          }

          const len = clues[idx];
          const maxStart = N - minTail[idx];
          for (let start = pos; start <= maxStart; start++) {
            if (aborted) return;
            if (start > pos && known[start - 1] === 1) break;
            let ok = true;
            let blockMask = 0;
            for (let j = 0; j < len; j++) {
              if (known[start + j] === 0) { ok = false; break; }
              blockMask |= (1 << (start + j));
            }
            if (!ok) continue;

            const after = start + len;
            if (idx < kCount - 1) {
              if (after < N && known[after] === 1) continue;
              dfs(idx + 1, after + 1, mask | blockMask);
            } else {
              dfs(idx + 1, after, mask | blockMask);
            }
          }
        }

        dfs(0, 0, 0);
        if (validCount === 0) return { valid: false, changed: false };
        if (aborted || unknownMask === 0) return { valid: true, changed: false };

        let changed = false;
        for (let i = 0; i < N; i++) {
          if (known[i] === -1) {
            if (allMine & (1 << i)) { known[i] = 1; changed = true; }
            else if (allSafe & (1 << i)) { known[i] = 0; changed = true; }
          }
        }
        return { valid: true, changed };
      }

      // Pure Nonogram line-intersection solver (no guessing, never reads solution grid).
      // If solved === true, every cell is logically forced => 100% unique & guess-free.
      function solveNonogramPureLine(rowClues, colClues, rows, cols) {
        const known = Array.from({ length: rows }, () => new Int8Array(cols).fill(-1));
        const colBuf = new Int8Array(rows);
        const dirtyRows = new Uint8Array(rows).fill(1);
        const dirtyCols = new Uint8Array(cols).fill(1);
        let solvedCount = 0;
        let progress = true;

        while (progress) {
          progress = false;
          for (let r = 0; r < rows; r++) {
            if (!dirtyRows[r]) continue;
            dirtyRows[r] = 0;
            const row = known[r];
            const res = solveNonogramLine(rowClues[r], row);
            if (!res.valid) return { valid: false, solved: false, unique: false, solvedCount, known };
            if (res.changed) {
              progress = true;
              for (let c = 0; c < cols; c++) {
                if (row[c] !== -1 && dirtyCols[c] !== 2) {
                  // track newly solved cells below
                }
              }
            }
          }
          // Recompute solved count and mark dirty columns for any row changes
          let newSolved = 0;
          for (let r = 0; r < rows; r++) {
            const row = known[r];
            for (let c = 0; c < cols; c++) {
              if (row[c] !== -1) newSolved++;
            }
          }
          if (progress) {
            dirtyCols.fill(1);
            solvedCount = newSolved;
            if (solvedCount === rows * cols) {
              return { valid: true, solved: true, unique: true, solvedCount, known };
            }
          }

          let colChanged = false;
          for (let c = 0; c < cols; c++) {
            if (!dirtyCols[c]) continue;
            dirtyCols[c] = 0;
            for (let r = 0; r < rows; r++) colBuf[r] = known[r][c];
            const res = solveNonogramLine(colClues[c], colBuf);
            if (!res.valid) return { valid: false, solved: false, unique: false, solvedCount, known };
            if (res.changed) {
              colChanged = true;
              for (let r = 0; r < rows; r++) {
                if (known[r][c] === -1 && colBuf[r] !== -1) {
                  known[r][c] = colBuf[r];
                  solvedCount++;
                  dirtyRows[r] = 1;
                }
              }
            }
          }
          if (colChanged) {
            progress = true;
            if (solvedCount === rows * cols) {
              return { valid: true, solved: true, unique: true, solvedCount, known };
            }
          }
        }

        const solved = solvedCount === rows * cols;
        return { valid: true, solved, unique: solved, solvedCount, known };
      }

      // Propagates pure Nonogram row/column constraints to fixed point
      function propagateNonogramOnly(rowClues, colClues, known, rows, cols) {
        let progress = true;
        const colBuf = new Int8Array(rows);
        while (progress) {
          progress = false;
          for (let r = 0; r < rows; r++) {
            const res = solveNonogramLine(rowClues[r], known[r]);
            if (!res.valid) return false;
            if (res.changed) progress = true;
          }
          for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) colBuf[r] = known[r][c];
            const res = solveNonogramLine(colClues[c], colBuf);
            if (!res.valid) return false;
            if (res.changed) {
              for (let r = 0; r < rows; r++) known[r][c] = colBuf[r];
              progress = true;
            }
          }
        }
        return true;
      }

      // Condition (a): Checks whether pure Nonogram clues leave genuine ambiguity (>= 2 valid solutions)
      function hasNonogramAmbiguity(rowClues, colClues, rows, cols) {
        const init = Array.from({ length: rows }, () => new Int8Array(cols).fill(-1));
        if (!propagateNonogramOnly(rowClues, colClues, init, rows, cols)) return false;

        // If pure line-by-line Nonogram solved every cell, it is NOT ambiguous
        let hasUnknown = false;
        for (let r = 0; r < rows && !hasUnknown; r++) {
          for (let c = 0; c < cols; c++) {
            if (init[r][c] === -1) { hasUnknown = true; break; }
          }
        }
        if (!hasUnknown) return false;

        // Bounded backtracking to verify at least 2 distinct Nonogram solutions exist
        let solutions = 0;
        let nodes = 0;
        const MAX_NODES = 120;

        function search(board) {
          if (solutions >= 2 || ++nodes > MAX_NODES) return;

          // Pick first unknown cell
          let ur = -1, uc = -1;
          for (let r = 0; r < rows && ur === -1; r++) {
            for (let c = 0; c < cols; c++) {
              if (board[r][c] === -1) { ur = r; uc = c; break; }
            }
          }
          if (ur === -1) {
            solutions++;
            return;
          }

          for (let val = 0; val <= 1; val++) {
            if (solutions >= 2) return;
            const copy = board.map(row => row.slice());
            copy[ur][uc] = val;
            if (propagateNonogramOnly(rowClues, colClues, copy, rows, cols)) {
              search(copy);
            }
          }
        }

        search(init);
        return solutions >= 2;
      }

      // Marks starterCell (and its 0-flood-fill region if adj === 0) as revealed SAFE in solver state
      function applyStarterToKnown(grid, adj, rows, cols, known, starterCell) {
        if (!starterCell) return 0;
        const [sr, sc] = starterCell;
        if (grid[sr][sc]) return 0;
        const queue = [[sr, sc]];
        let opened = 0;
        while (queue.length > 0) {
          const [r, c] = queue.shift();
          if (known[r][c] === 0 || grid[r][c]) continue;
          known[r][c] = 0;
          opened++;
          if (adj[r][c] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr, nc = c + dc;
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && known[nr][nc] === -1 && !grid[nr][nc]) {
                  queue.push([nr, nc]);
                }
              }
            }
          }
        }
        return opened;
      }

      // Condition (b): Constraint Solver combining Nonogram clues + Minesweeper neighbor numbers
      function analyzePuzzleSolvability(grid, rows, cols, useMinesweeper = true, starterCell = null) {
        const rowClues = [];
        const colClues = [];
        for (let r = 0; r < rows; r++) rowClues.push(computeRuns(grid[r]));
        for (let c = 0; c < cols; c++) {
          const col = [];
          for (let r = 0; r < rows; r++) col.push(grid[r][c]);
          colClues.push(computeRuns(col));
        }
        const adj = computeAdjacentCounts(grid, rows, cols);
        const known = Array.from({ length: rows }, () => new Int8Array(cols).fill(-1));

        if (starterCell) {
          applyStarterToKnown(grid, adj, rows, cols, known, starterCell);
        }

        let progress = true;
        while (progress) {
          progress = false;

          for (let r = 0; r < rows; r++) {
            const res = solveNonogramLine(rowClues[r], known[r]);
            if (!res.valid) return false;
            if (res.changed) progress = true;
          }

          const colBuf = new Int8Array(rows);
          for (let c = 0; c < cols; c++) {
            for (let r = 0; r < rows; r++) colBuf[r] = known[r][c];
            const res = solveNonogramLine(colClues[c], colBuf);
            if (!res.valid) return false;
            if (res.changed) {
              for (let r = 0; r < rows; r++) known[r][c] = colBuf[r];
              progress = true;
            }
          }

          if (!useMinesweeper) continue;

          const constraints = [];
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (known[r][c] !== 0) continue;
              const unknowns = [];
              let knownMines = 0;
              for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                  if (dr === 0 && dc === 0) continue;
                  const nr = r + dr, nc = c + dc;
                  if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                  if (known[nr][nc] === 1) knownMines++;
                  else if (known[nr][nc] === -1) unknowns.push(nr * cols + nc);
                }
              }
              if (unknowns.length === 0) continue;
              const rem = adj[r][c] - knownMines;
              if (rem < 0 || rem > unknowns.length) return false;

              if (rem === 0) {
                for (const id of unknowns) known[Math.floor(id / cols)][id % cols] = 0;
                progress = true;
              } else if (rem === unknowns.length) {
                for (const id of unknowns) known[Math.floor(id / cols)][id % cols] = 1;
                progress = true;
              } else {
                constraints.push({ set: new Set(unknowns), list: unknowns, rem });
              }
            }
          }

          if (!progress && constraints.length > 1) {
            for (let i = 0; i < constraints.length && !progress; i++) {
              const A = constraints[i];
              for (let j = 0; j < constraints.length; j++) {
                if (i === j) continue;
                const B = constraints[j];
                if (A.list.length >= B.list.length) continue;
                let isSubset = true;
                for (const id of A.list) { if (!B.set.has(id)) { isSubset = false; break; } }
                if (!isSubset) continue;
                const diff = B.list.filter(id => !A.set.has(id));
                const dRem = B.rem - A.rem;
                if (dRem === 0) {
                  for (const id of diff) known[Math.floor(id / cols)][id % cols] = 0;
                  progress = true;
                  break;
                } else if (dRem === diff.length) {
                  for (const id of diff) known[Math.floor(id / cols)][id % cols] = 1;
                  progress = true;
                  break;
                }
              }
            }
          }
        }

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (known[r][c] === -1) return false;
            if ((known[r][c] === 1) !== grid[r][c]) return false;
          }
        }
        return true;
      }

      // Picks a useful 1-cell safe opening foothold that lets the player start without deadlock
      function findDualMechanicStarter(grid, rows, cols, rng = Math.random) {
        const adj = computeAdjacentCounts(grid, rows, cols);
        const totalSafe = rows * cols - grid.flat().filter(Boolean).length;
        const maxAutoReveal = Math.max(4, Math.floor(totalSafe * 0.25));

        const zeroCandidates = [];
        const clueCandidates = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (grid[r][c]) continue;
            if (adj[r][c] === 0) zeroCandidates.push([r, c]);
            else clueCandidates.push([r, c]);
          }
        }

        // Shuffle candidates deterministically via rng
        function shuffle(arr) {
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
          }
        }
        shuffle(zeroCandidates);
        shuffle(clueCandidates);

        // Try compact 0-cells first, then informative clue cells
        const ordered = [];
        for (const cell of zeroCandidates.slice(0, 3)) {
          const probe = Array.from({ length: rows }, () => new Int8Array(cols).fill(-1));
          const opened = applyStarterToKnown(grid, adj, rows, cols, probe, cell);
          if (opened <= maxAutoReveal) ordered.push(cell);
        }
        for (const cell of clueCandidates.slice(0, 6)) ordered.push(cell);

        for (const cell of ordered) {
          if (analyzePuzzleSolvability(grid, rows, cols, true, cell)) {
            return cell;
          }
        }
        return null;
      }

      const FALLBACK_BOARDS = {
        4: {
          grid: [
            [1,0,0,0],
            [0,1,0,0],
            [0,0,0,1],
            [0,0,0,0]
          ],
          starter: [0, 1]
        },
        5: {
          grid: [
            [1,0,0,0,0],
            [0,1,0,0,1],
            [0,0,0,1,0],
            [0,0,1,0,0],
            [0,0,0,0,0]
          ],
          starter: [0, 1]
        },
        6: {
          grid: [
            [0,0,0,0,0,0],
            [0,1,0,1,0,1],
            [0,0,1,0,1,0],
            [0,0,1,0,1,1],
            [0,0,1,0,1,1],
            [1,0,0,0,1,0]
          ],
          starter: [1, 2]
        },
        7: {
          grid: [
            [0,0,1,0,0,1,1],
            [0,1,0,0,0,1,0],
            [1,0,0,0,0,0,1],
            [1,1,0,1,0,1,1],
            [0,0,0,0,0,1,0],
            [1,1,0,1,1,1,0],
            [0,1,1,0,0,1,1]
          ],
          starter: [4, 1]
        },
        8: {
          grid: [
            [0,0,0,1,0,1,0,0],
            [0,1,0,0,0,0,0,0],
            [0,0,1,1,0,0,0,0],
            [1,0,0,0,0,0,0,1],
            [1,0,1,0,0,0,0,0],
            [1,0,1,0,1,0,0,0],
            [1,1,0,0,0,0,1,1],
            [0,1,1,0,1,0,1,1]
          ],
          starter: [1, 7]
        },
        9: {
          grid: [
            [1,0,1,0,0,1,0,1,0],
            [0,1,0,1,0,0,1,0,1],
            [0,0,1,0,1,0,1,1,0],
            [1,0,0,1,0,1,0,0,1],
            [0,1,0,0,1,0,0,1,0],
            [1,0,1,0,0,1,1,0,0],
            [0,1,0,1,1,0,0,1,0],
            [0,0,1,0,0,1,0,0,1],
            [1,0,0,1,0,0,1,0,1]
          ],
          starter: [0, 1]
        }
      };

      function buildPuzzleObject(grid, rows, cols, starterCell = null) {
        const rowClues = [];
        const colClues = [];
        let totalMines = 0;
        for (let r = 0; r < rows; r++) {
          rowClues.push(computeRuns(grid[r]));
          for (let c = 0; c < cols; c++) if (grid[r][c]) totalMines++;
        }
        for (let c = 0; c < cols; c++) {
          const col = [];
          for (let r = 0; r < rows; r++) col.push(grid[r][c]);
          colClues.push(computeRuns(col));
        }
        const adj = computeAdjacentCounts(grid, rows, cols);
        return { rows, cols, grid, rowClues, colClues, adj, totalMines, starterCell };
      }

      function generateSolvablePuzzle(rows, cols, rng = Math.random, densityOrCfg = 0.5, requireZero = false) {
        rows = Math.max(1, Math.min(15, Math.floor(rows)));
        cols = Math.max(1, Math.min(9, Math.floor(cols)));
        const totalCells = rows * cols;
        let baseMin, baseMax;
        if (densityOrCfg && typeof densityOrCfg === "object" && typeof densityOrCfg.mineRatioMin === "number") {
          baseMin = densityOrCfg.mineRatioMin;
          baseMax = densityOrCfg.mineRatioMax;
        } else {
          const densityBias = typeof densityOrCfg === "number" ? densityOrCfg : 0.5;
          baseMin = 0.30 + densityBias * 0.05;
          baseMax = 0.42 + densityBias * 0.06;
        }
        const minFloor = Math.min(rows, cols) <= 4 ? 3 : 4;
        const minMines = Math.max(minFloor, Math.round(totalCells * baseMin));
        const maxMines = Math.max(minMines, Math.round(totalCells * baseMax));
        const maxEmptyLines = minMines <= Math.max(rows, cols)
          ? rows + cols
          : (minMines < Math.ceil((rows + cols) * 0.72) ? 4 : 1);
        const indices = Array.from({ length: totalCells }, (_, i) => i);
        const MAX_ATTEMPTS = 400;

        const computeAllClues = (grid) => {
          let emptyLines = 0;
          const rowClues = [];
          const colClues = [];
          for (let r = 0; r < rows; r++) {
            if (grid[r].every(v => !v)) emptyLines++;
            rowClues.push(computeRuns(grid[r]));
          }
          for (let c = 0; c < cols; c++) {
            const col = [];
            let any = false;
            for (let r = 0; r < rows; r++) {
              col.push(grid[r][c]);
              if (grid[r][c]) any = true;
            }
            if (!any) emptyLines++;
            colClues.push(computeRuns(col));
          }
          return { rowClues, colClues, emptyLines };
        };

        const pickStarterSafe = (grid) => {
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (!grid[r][c]) return [r, c];
            }
          }
          return null;
        };

        const hasZeroSafeCell = (grid) => {
          const adjCheck = computeAdjacentCounts(grid, rows, cols);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (!grid[r][c] && adjCheck[r][c] === 0) return true;
            }
          }
          return false;
        };

        let bestGrid = null;
        let bestSolvedCount = -1;

        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
          const mineTarget = minMines + Math.floor(rng() * (maxMines - minMines + 1));
          const grid = Array.from({ length: rows }, () => Array(cols).fill(false));

          if (attempt % 2 === 1 && totalCells > 36) {
            // Contiguous run placement produces stronger, cleaner Nonogram clues on larger boards
            let placed = 0;
            let guard = 0;
            while (placed < mineTarget && guard++ < totalCells * 4) {
              const horiz = rng() < 0.5;
              const runLen = 2 + Math.floor(rng() * 3); // 2..4
              const sr = Math.floor(rng() * rows);
              const sc = Math.floor(rng() * cols);
              for (let k = 0; k < runLen && placed < mineTarget; k++) {
                const rr = horiz ? sr : sr + k;
                const cc = horiz ? sc + k : sc;
                if (rr >= rows || cc >= cols) break;
                if (!grid[rr][cc]) { grid[rr][cc] = true; placed++; }
              }
            }
            if (placed < minMines) {
              for (let i = totalCells - 1; i > 0; i--) {
                const j = Math.floor(rng() * (i + 1));
                const tmp = indices[i]; indices[i] = indices[j]; indices[j] = tmp;
              }
              for (let k = 0; k < totalCells && placed < minMines; k++) {
                const idx = indices[k];
                const rr = Math.floor(idx / cols), cc = idx % cols;
                if (!grid[rr][cc]) { grid[rr][cc] = true; placed++; }
              }
            }
          } else {
            for (let i = totalCells - 1; i > 0; i--) {
              const j = Math.floor(rng() * (i + 1));
              const tmp = indices[i]; indices[i] = indices[j]; indices[j] = tmp;
            }
            for (let k = 0; k < mineTarget; k++) {
              const idx = indices[k];
              grid[Math.floor(idx / cols)][idx % cols] = true;
            }
          }

          let { rowClues, colClues, emptyLines } = computeAllClues(grid);
          if (emptyLines > maxEmptyLines) continue;

          // Pure Nonogram line-intersection check (100% guess-free & mathematically unique)
          let res = solveNonogramPureLine(rowClues, colClues, rows, cols);

          // Guided single-cell repair for near-solved larger boards
          if (!res.solved && totalCells >= 42 && res.solvedCount >= Math.floor(totalCells * 0.65)) {
            let curMines = mineTarget;
            for (let step = 0; step < 6 && !res.solved; step++) {
              const unknowns = [];
              for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                  if (res.known[r][c] === -1) unknowns.push([r, c]);
                }
              }
              if (unknowns.length === 0) break;
              const [ur, uc] = unknowns[Math.floor(rng() * unknowns.length)];
              const prev = grid[ur][uc];
              const nextMines = curMines + (prev ? -1 : 1);
              if (nextMines < minMines || nextMines > maxMines) break;
              grid[ur][uc] = !prev;
              const nextClues = computeAllClues(grid);
              const nextRes = solveNonogramPureLine(nextClues.rowClues, nextClues.colClues, rows, cols);
              if (nextRes.valid && nextRes.solvedCount >= res.solvedCount && nextClues.emptyLines <= maxEmptyLines) {
                curMines = nextMines;
                rowClues = nextClues.rowClues;
                colClues = nextClues.colClues;
                res = nextRes;
              } else {
                grid[ur][uc] = prev;
              }
            }
          }

          if (res.valid && res.solvedCount > bestSolvedCount) {
            bestSolvedCount = res.solvedCount;
            bestGrid = grid.map(r => r.slice());
          }

          if (!res.solved) continue;

          if (requireZero && attempt < 220 && !hasZeroSafeCell(grid)) continue;

          return buildPuzzleObject(grid, rows, cols, pickStarterSafe(grid));
        }

        if (bestGrid) {
          return buildPuzzleObject(bestGrid, rows, cols, pickStarterSafe(bestGrid));
        }

        const fb = FALLBACK_BOARDS[cols] || FALLBACK_BOARDS[6];
        const grid = Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => Boolean(fb.grid[r % fb.grid.length][c % fb.grid[0].length]))
        );
        return buildPuzzleObject(grid, rows, cols, pickStarterSafe(grid));
      }

      function generateDailyPuzzle(dateKey) {
        const seed = hashString("NONOSWEEPER_DAILY_" + dateKey);
        return generateSolvablePuzzle(7, 7, mulberry32(seed), 0.55);
      }

      // Logical Hint Finder: returns logical targets and the clue that proves them.
      function findLogicalHint(puzzle, cellStates) {
        const rows = puzzle.rows;
        const cols = puzzle.cols;
        const makeHint = (targets, type, messageKey, params = {}, lineType = null, lineIndex = -1, cause = null) => ({
          targets: targets.map(([r, c]) => ({ r, c })),
          r: targets[0][0],
          c: targets[0][1],
          type,
          messageKey,
          params,
          lineType,
          lineIndex,
          cause
        });

        // First check if player placed any WRONG flag!
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (cellStates[r][c] === "flagged" && !puzzle.grid[r][c]) {
              return makeHint([[r, c]], "wrong_flag", "hintWhyWrongFlag", {}, null, -1, [r, c]);
            }
          }
        }

        // Build current known board (open -> 0, flagged/exploded -> 1, hidden -> -1)
        const known = Array.from({ length: rows }, (_, r) => {
          const row = new Int8Array(cols);
          for (let c = 0; c < cols; c++) {
            const st = cellStates[r][c];
            row[c] = st === "open" ? 0 : (st === "flagged" || st === "exploded") ? 1 : -1;
          }
          return row;
        });

        // A zero clue is the clearest deduction and should be taught first.
        for (let r = 0; r < rows; r++) {
          if (puzzle.rowClues[r][0] === 0) {
            const targets = [];
            for (let c = 0; c < cols; c++) if (known[r][c] === -1) targets.push([r, c]);
            if (targets.length) return makeHint(targets, "safe", "hintWhyZero",
              { lineName: t("hintBoardRow"), line: r + 1 }, "row", r);
          }
        }
        for (let c = 0; c < cols; c++) {
          if (puzzle.colClues[c][0] === 0) {
            const targets = [];
            for (let r = 0; r < rows; r++) if (known[r][c] === -1) targets.push([r, c]);
            if (targets.length) return makeHint(targets, "safe", "hintWhyZero",
              { lineName: t("hintBoardColumn"), line: c + 1 }, "col", c);
          }
        }

        const inspectLine = (clues, line, isRow, index) => {
          const copy = line.slice();
          const result = solveNonogramLine(clues, copy);
          if (!result.valid || !result.changed) return null;
          const forcedMines = [];
          const forcedSafe = [];
          for (let pos = 0; pos < line.length; pos++) {
            if (line[pos] !== -1) continue;
            if (copy[pos] === 1) forcedMines.push(pos);
            else if (copy[pos] === 0) forcedSafe.push(pos);
          }
          const type = forcedMines.length ? "mine" : "safe";
          const positions = forcedMines.length ? forcedMines : forcedSafe;
          if (!positions.length) return null;
          const targets = positions.map(pos => isRow ? [index, pos] : [pos, index]);
          const hiddenCount = line.reduce((sum, state) => sum + (state === -1 ? 1 : 0), 0);
          const knownMines = line.reduce((sum, state) => sum + (state === 1 ? 1 : 0), 0);
          const remainingMines = clues.reduce((sum, clue) => sum + clue, 0) - knownMines;
          const lineName = t(isRow ? "hintBoardRow" : "hintBoardColumn");
          const params = {
            lineName,
            line: index + 1,
            clue: Math.max(...clues),
            remaining: hiddenCount
          };
          const exactMineCount = type === "mine" && clues.length === 1 &&
            hiddenCount > 0 && remainingMines === hiddenCount;
          if (exactMineCount) params.clue = clues[0];
          return makeHint(targets, type,
            exactMineCount ? "hintWhyLineMine" :
              type === "mine" ? clues.length === 1 ? "hintWhyOverlapSingle" : "hintWhyOverlap" : "hintWhyLineSafe",
            params, isRow ? "row" : "col", index);
        };

        // 1. Try Nonogram row and column deductions, including forced overlaps.
        for (let r = 0; r < rows; r++) {
          const hint = inspectLine(puzzle.rowClues[r], known[r], true, r);
          if (hint) return hint;
        }
        for (let c = 0; c < cols; c++) {
          const col = new Int8Array(rows);
          for (let r = 0; r < rows; r++) col[r] = known[r][c];
          const hint = inspectLine(puzzle.colClues[c], col, false, c);
          if (hint) return hint;
        }

        // 2. Try Minesweeper direct neighbor deduction
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (known[r][c] !== 0) continue;
            const unknowns = [];
            let knownMines = 0;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r + dr, nc = c + dc;
                if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                if (known[nr][nc] === 1) knownMines++;
                else if (known[nr][nc] === -1) unknowns.push([nr, nc]);
              }
            }
            if (!unknowns.length) continue;
            const rem = puzzle.adj[r][c] - knownMines;
            if (rem === 0) {
              return makeHint(unknowns, "safe", "hintWhyNeighborSafe",
                { value: puzzle.adj[r][c], unknown: unknowns.length }, null, -1, [r, c]);
            }
            if (rem === unknowns.length) {
              return makeHint(unknowns, "mine", "hintWhyNeighborMine",
                { value: puzzle.adj[r][c], unknown: unknowns.length, remaining: rem }, null, -1, [r, c]);
            }
          }
        }

        // 3. Fallback: pick any remaining hidden safe cell
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (cellStates[r][c] === "hidden" && !puzzle.grid[r][c]) {
              return makeHint([[r, c]], "safe", "hintWhyFallback", {}, "row", r);
            }
          }
        }
        return null;
      }

      /* =========================================================
         APP & GAME STATE
         ========================================================= */
      const appState = {
        activeScreen: "home" // "home" | "game"
      };
      let pendingModeLaunch = null;

      function createDefaultRunState() {
        return {
          planetId: "aqua_01",
          floor: 1,
          skipAquaUsed: false,
          shields: 0,
          pendingPlanetVictory: false,
          pendingPlanetAdvance: false,
          expeditionComplete: false,
          runGold: 0,
          hintPrice: HINT_GOLD_COST,
          goldSettled: false,
          goldSettledAmount: 0,
          floorGoldStart: 0,
          floorAssistCap: 0,
          floorAssistCells: [],
          floorAutoFlagsUsed: 0,
          floorMineHintsUsed: 0,
          floorOverdriveUsed: false,
          floorMagnifierUsed: false,
          goldMultiplier: 1.0,
          greedyStacks: 0,
          dodgeChance: 0,
          trapStacks: 0,
          floorSafeGold: 1,
          floorSafeGoldEarned: 0,
          floorSafeGoldSectorKey: null,
          pendingFastDig: false,
          pendingRadar: 0,
          pendingDetector: 0,
          pendingObserver: 0,
          pendingScanner: false,
          lastDraftIds: [],
          checkpointFloor: null,
          checkpointUsed: false,
          checkpointPurchases: 0,
          pendingCheckpointRespawn: false,
          // 16 new card fields
          pendingCopperCharm: 0,
          floorFirstSafeBonus: 0,
          kevlarActive: false,
          kevlarUsed: false,
          pendingMapScrap: 0,
          pendingCoffeeHint: 0,
          carryComboNext: false,
          scavengerStacks: 0,
          eagleEyeStacks: 0,
          magnifierStacks: 0,
          rerollStacks: 0,
          floorRerollsLeft: 0,
          safeZoneFloors: 0,
          floorSafeZoneReady: false,
          safeZoneUsed: false,
          shieldsmithStacks: 0,
          shieldsmithUsed: false,
          noDamageStreak: 0,
          tookDamageThisFloor: false,
          survivalHealUsed: false,
          thriftStacks: 0,
          phoenixCharges: 0,
          phoenixUsed: false,
          pendingPhoenixRevive: false,
          overdriveStacks: 0,
          goldenAgeStacks: 0,
          bastionStacks: 0,
          autoFlagChip: false,
          comboBountyStacks: 0,
          floorComboBountyUsed: false,
          steadyHand: false,
          floorSteadyUsed: false,
          oracleLens: false,
          aegisCore: false,
          xrayStacks: 0,
          floorXrayLeft: 0,
          lineScout: false,
          lineScoutLastSector: null,
          prismLens: false,
          prismUsedSectorKey: null,
          prismUsedThisFloor: false,
          goldVein: false,
          discountCouponReady: false,
          discountCouponUsed: false,
          amberChipStacks: 0,
          comboAnchor: false,
          floorComboAnchorUsed: false,
          riskMeter: false,
          salvageLedger: false,
          floorHintUsed: false,
          echoPing: false,
          floorFirstHintDone: false,
          shatterSignal: false,
          floorShatterUsed: false,
          coolRegulator: false,
          momentumCoil: false,
          halvingBrace: false,
          pulseScanner: false,
          floorSafeOpenedForPulse: 0,
          mirageBuffer: false,
          floorMirageUsed: false,
          comboMint: false,
          cascadeChip: false,
          runMaxCombo: 0,
          runHintsUsed: 0,
          runDamageTaken: 0,
          runRelicCount: 0,
          endlessRecordFloor: 1
        };
      }

      const game = {
        kind: "roguelike", // "roguelike" | "daily" | "endless"
        dailyKey: getTodayKey(),
        endlessCount: 1,
        rows: 6,
        cols: 6,
        mode: "dig",
        lives: MAX_LIVES,
        maxLives: MAX_LIVES,
        hintsLeft: HINTS_PER_GAME,
        status: "playing", // "playing" | "paused" | "won" | "lost"
        puzzle: null,
        cells: [],
        rewardedSafe: [],
        rewardedFlag: [],
        revealedSafe: 0,
        flaggedCount: 0,
        explodedCount: 0,
        seconds: 0,
        timerStarted: false,
        timerId: null,
        pendingDraftCardIds: null,
        combo: 0,
        completedRows: [],
        completedCols: [],
        run: createDefaultRunState()
      };

      /* =========================================================
         GAMEPLAY ENGINE
         ========================================================= */
      function stopTimer() {
        if (game.timerId !== null) {
          clearInterval(game.timerId);
          game.timerId = null;
        }
      }

      function resumeTimer() {
        if (!game.timerStarted || game.status !== "playing" || game.timerId !== null) return;
        game.timerId = setInterval(() => {
          game.seconds++;
          el.timerDisplay.textContent = formatTime(game.seconds);
          saveActiveRun();
        }, 1000);
      }

      function startTimerIfNeeded() {
        if (game.timerStarted || game.status !== "playing") return;
        game.timerStarted = true;
        resumeTimer();
      }

      function setMode(mode) {
        if (game.mode === mode) return;
        game.mode = mode;
        const isDig = mode === "dig";
        el.btnModeDig.classList.toggle("active", isDig);
        el.btnModeDig.setAttribute("aria-checked", String(isDig));
        el.btnModeFlag.classList.toggle("active", !isDig);
        el.btnModeFlag.setAttribute("aria-checked", String(!isDig));
        el.boardFrame.classList.toggle("mode-flag", !isDig);
        Sound.uiTap();
      }

      function renderHearts(hitIndex = -1) {
        let html = "";
        const total = game.maxLives || MAX_LIVES;
        const compactSize = total > 4 ? "15px" : total === 4 ? "17px" : "";
        const sizeAttr = compactSize ? ` style="width:${compactSize};height:${compactSize};"` : "";
        for (let i = 0; i < total; i++) {
          const isLost = i >= game.lives;
          const isHit = i === hitIndex;
          html += ICONS.heart.replace(
            'class="heart"',
            `class="heart${isLost ? " lost" : ""}${isHit ? " hit-anim" : ""}"${sizeAttr}`
          );
        }
        el.heartsContainer.innerHTML = html;
        updateLowHpVignette();
        updateConsoleTelemetry();
      }

      function getTotalGoldMultiplier() {
        const planet = getActivePlanet();
        const planetMult = (game.kind === "roguelike" && planet && planet.difficulty && planet.difficulty.goldMultiplier)
          ? planet.difficulty.goldMultiplier
          : 1.0;
        const metaMult = 1 + Math.min(0.30, ((save.upgrades && save.upgrades.goldBonus) || 0) * 0.10);
        const runExtra = Math.max(0, (game.run ? game.run.goldMultiplier : 1) - 1);
        const bastionExtra = (game.run && game.run.bastionStacks > 0)
          ? Math.min(0.10, Math.min(MAX_SHIELDS, game.run.shields || 0) * 0.05 * Math.min(2, game.run.bastionStacks))
          : 0;
        const mintMult = (game.kind === "roguelike" && game.run && game.run.comboMint && (game.combo || 0) >= 10) ? 1.35 : 1.0;
        return Number((GOLD_REWARD_SCALE * (metaMult + runExtra + bastionExtra) * planetMult * mintMult).toFixed(2));
      }

      const CARD_BY_ID = new Map(ROGUELIKE_CARDS.map(c => [c.id, c]));

      function getActiveRelicEntries() {
        if (!game.run) return [];
        const r = game.run;
        const items = [];
        const addItem = (id, stack = 1, badgeText = null) => {
          const card = CARD_BY_ID.get(id);
          if (!card) return;
          items.push({ card, stack, badgeText });
        };

        if (r.phoenixCharges > 0) addItem("phoenix_feather", r.phoenixCharges);
        if (r.kevlarActive && !r.kevlarUsed) addItem("kevlar_vest", 1);
        if (r.autoFlagChip) addItem("auto_flag_chip");
        if (r.oracleLens) addItem("oracle_lens");
        if (r.aegisCore) addItem("aegis_core");
        if (r.steadyHand) addItem("steady_hand");
        if (r.comboBountyStacks > 0) addItem("combo_bounty", r.comboBountyStacks);
        if (r.lineScout) addItem("line_scout");
        if (r.prismLens) addItem("prism_lens", 1, r.prismUsedThisFloor ? "0/1" : "1/1");
        if (r.goldVein) addItem("gold_vein");
        if (r.discountCouponReady && !r.discountCouponUsed) addItem("margin_coupon", 1, "-20%");
        if (r.amberChipStacks > 0) addItem("amber_chip", r.amberChipStacks);
        if (r.comboAnchor) addItem("combo_anchor", 1, r.floorComboAnchorUsed ? "0/1" : "1/1");
        if (r.riskMeter) addItem("risk_meter");
        if (r.salvageLedger) addItem("salvage_ledger");
        if (r.echoPing) addItem("echo_ping", 1, r.floorFirstHintDone ? "0/1" : "1/1");
        if (r.shatterSignal) addItem("shatter_signal", 1, r.floorShatterUsed ? "0/1" : "1/1");
        if (r.coolRegulator) addItem("cool_regulator");
        if (r.momentumCoil) addItem("momentum_coil");
        if (r.halvingBrace) addItem("halving_brace");
        if (r.pulseScanner) addItem("pulse_scanner");
        if (r.mirageBuffer) addItem("mirage_buffer", 1, r.floorMirageUsed ? "0/1" : "1/1");
        if (r.comboMint) addItem("combo_mint");
        if (r.cascadeChip) addItem("cascade_chip");
        if (r.xrayStacks > 0) addItem("xray_lens", r.xrayStacks);
        if (r.trapStacks > 0) addItem("trap_disarmer", r.trapStacks);
        if (r.overdriveStacks > 0) addItem("overdrive", r.overdriveStacks);
        if (r.bastionStacks > 0) addItem("bastion", r.bastionStacks);
        if (r.goldenAgeStacks > 0) addItem("golden_age", r.goldenAgeStacks);
        if (r.greedyStacks > 0) addItem("greedy", r.greedyStacks);
        if (r.eagleEyeStacks > 0) addItem("eagle_eye", r.eagleEyeStacks);
        if (r.magnifierStacks > 0) addItem("magnifier", r.magnifierStacks);
        if (r.rerollStacks > 0) addItem("loaded_die", r.rerollStacks);
        if (r.shieldsmithStacks > 0) addItem("shieldsmith", r.shieldsmithStacks);
        if (r.thriftStacks > 0) addItem("thrift", r.thriftStacks);
        if (r.scavengerStacks > 0) addItem("scavenger", r.scavengerStacks);
        const safeZoneLeft = (r.safeZoneFloors || 0) + (r.floorSafeZoneReady ? 1 : 0);
        if (safeZoneLeft > 0) addItem("safe_zone", safeZoneLeft, `${safeZoneLeft}`);
        if (r.floorFirstSafeBonus > 0) addItem("copper_charm", 1, `+${r.floorFirstSafeBonus}G`);
        return items;
      }

      function renderPassiveBadges() {
        if (!el.passiveBar || !game.run) return;
        const items = getActiveRelicEntries();

        if (items.length === 0) {
          el.passiveBar.classList.remove("has-items");
          el.passiveBar.innerHTML = "";
          return;
        }

        el.passiveBar.classList.add("has-items");
        el.passiveBar.innerHTML = "";
        for (const item of items) {
          const copy = getCardCopy(item.card);
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "passive-chip";
          chip.style.borderColor = item.card.color;
          chip.title = `${copy.title}: ${copy.desc}`;
          const stackHtml = item.badgeText
            ? `<span class="passive-chip-stack">${item.badgeText}</span>`
            : (item.stack > 1 ? `<span class="passive-chip-stack">x${item.stack}</span>` : "");
          chip.innerHTML = `<span style="color:${item.card.color}; display:grid; place-items:center;">${item.card.icon}</span><span>${copy.title}</span>${stackHtml}`;
          chip.addEventListener("click", () => {
            Sound.uiTap();
            if (typeof showRelicDetailModal === "function") {
              showRelicDetailModal(item);
            } else {
              showToast(`${copy.title}: ${copy.desc}`);
            }
          });
          el.passiveBar.appendChild(chip);
        }
      }

      function updateCheckpointUI() {
        applyModeHudVisibility();
        const cost = getCheckpointCost();
        const btn = el.btnCheckpoint;
        const pauseBtn = el.btnPauseCheckpoint;
        const hasActiveCheckpoint = game.run.checkpointFloor !== null;
        const canAfford = (game.run.runGold || 0) >= cost;
        btn.classList.toggle("cp-saved", hasActiveCheckpoint);
        btn.classList.remove("cp-used");
        btn.classList.toggle("cant-afford", !canAfford);
        btn.disabled = !canAfford;
        pauseBtn.disabled = !canAfford;
        pauseBtn.classList.toggle("cant-afford", !canAfford);
        pauseBtn.style.opacity = canAfford ? "1" : "0.45";
        el.checkpointLabel.textContent = t("cpShort", { cost });
        pauseBtn.textContent = t(
          hasActiveCheckpoint ? "cpBtnReplace" : "cpBtnBuy",
          { f: hasActiveCheckpoint ? game.run.checkpointFloor : game.run.floor, cost }
        );
        pauseBtn.title = hasActiveCheckpoint
          ? t("cpBtnSaved", { f: game.run.checkpointFloor })
          : t("cpBtnBuy", { f: game.run.floor, cost });
        btn.title = pauseBtn.title;
      }

      function buyCheckpoint(triggerEl = el.btnCheckpoint) {
        if (!game.puzzle || (game.status !== "playing" && game.status !== "paused")) return;
        Sound.unlock();
        const cost = getCheckpointCost();
        if ((game.run.runGold || 0) < cost) {
          if (triggerEl) {
            triggerEl.classList.remove("shake-btn");
            void triggerEl.offsetWidth;
            triggerEl.classList.add("shake-btn");
          }
          vibrate(30);
          showToast(t("toastNotEnoughGold", { cost }));
          return;
        }
        game.run.runGold -= cost;
        const previousPurchases = Number.isInteger(game.run.checkpointPurchases)
          ? Math.max(0, game.run.checkpointPurchases)
          : 0;
        const replacedCheckpoint = game.run.checkpointFloor !== null;
        game.run.checkpointPurchases = previousPurchases + 1;
        game.run.checkpointFloor = game.run.floor;
        game.run.checkpointUsed = false;
        updatePlanetRecord(getActivePlanet().id, {
          checkpointFloor: game.run.floor,
          checkpointUsed: false
        });
        Sound.cardPick();
        vibrate(20);
        updateHUD();
        saveActiveRun();
        showToast(t(replacedCheckpoint ? "toastCpReplaced" : "toastCpSaved", { f: game.run.floor, cost }));
      }

      function getHintCost() {
        const raw = Number(game.run && game.run.hintPrice);
        let cost = Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : HINT_GOLD_COST;
        if (game.run && game.run.echoPing && !game.run.floorFirstHintDone) {
          cost = Math.max(20, cost - 15);
        }
        if (game.run && game.run.discountCouponReady && !game.run.discountCouponUsed) {
          cost = Math.max(15, Math.round(cost * 0.8));
        }
        return cost;
      }

      function updateHUD() {
        const remaining = game.puzzle.totalMines - game.flaggedCount - game.explodedCount;
        el.minesLeft.textContent = String(remaining);
        el.timerDisplay.textContent = formatTime(game.seconds);
        const hintCost = getHintCost();
        if (el.hintPriceLabel) el.hintPriceLabel.textContent = String(hintCost);

        if (game.hintsLeft > 0) {
          el.btnHint.classList.remove("hint-buy-mode", "cant-afford");
          el.btnHint.title = t("hintUseTitle", { n: game.hintsLeft, cost: hintCost });
          el.hintBadge.textContent = String(game.hintsLeft);
          el.hintBadge.classList.remove("buy-hint");
          el.hintBadge.style.opacity = "1";
        } else {
          el.btnHint.classList.add("hint-buy-mode");
          el.btnHint.classList.toggle("cant-afford", (game.run.runGold || 0) < hintCost);
          el.btnHint.title = t("hintBuyTitle", { cost: hintCost });
          el.hintBadge.textContent = `${hintCost}G`;
          el.hintBadge.classList.add("buy-hint");
        }

        el.floorDisplay.textContent = t("floorLabel", { n: game.run.floor });
        el.shieldDisplay.textContent = `${Math.min(MAX_SHIELDS, Math.max(0, game.run.shields || 0))}/${MAX_SHIELDS}`;
        el.shieldPill.classList.toggle("has-shield", game.run.shields > 0);
        el.goldDisplay.textContent = String(game.run.runGold || 0);
        el.goldPill.style.display = (game.kind === "endless" || game.kind === "daily" || game.kind === "tutorial" || game.kind === "endless_record" || game.kind === "vs") ? "none" : "";
        el.goldPill.title = t("runGoldLabel");
        el.homeGoldVal.textContent = String(save.bankGold || 0);
        el.homeGoldPill.title = t("bankGoldLabel");

        const totalMult = getTotalGoldMultiplier();
        if (Math.abs(totalMult - 1) > 0.001) {
          el.goldMultTag.textContent = `×${totalMult.toFixed(1)}`;
          el.goldMultTag.style.display = "";
        } else {
          el.goldMultTag.style.display = "none";
        }

        updateCheckpointUI();
        renderPassiveBadges();
      }

      function addGold(baseAmount) {
        if (!(baseAmount > 0)) return 0;
        if (game.kind === "endless" || game.kind === "daily" || game.kind === "tutorial" || game.kind === "endless_record" || game.kind === "vs") return 0; // Free Play, Daily, Tutorial, Endless Record & VS grant no gold
        const scaledBase = Math.max(1, Math.round(baseAmount * getTotalGoldMultiplier()));
        const gained = scaledBase;
        game.run.runGold = Math.max(0, Math.floor(game.run.runGold || 0)) + gained;
        el.goldPill.classList.remove("pop-anim");
        void el.goldPill.offsetWidth;
        el.goldPill.classList.add("pop-anim");
        return gained;
      }

      function addSafeCellGold(safeCellCount) {
        const cells = Math.max(0, Math.floor(Number(safeCellCount) || 0));
        if (cells === 0) return 0;
        if (game.kind === "endless" || game.kind === "daily" || game.kind === "tutorial" || game.kind === "endless_record" || game.kind === "vs") return 0; // Free Play, Daily, Tutorial, Endless Record & VS grant no gold

        const earned = Math.max(0, Math.floor(game.run.floorSafeGoldEarned || 0));
        const remaining = MAX_SAFE_CELL_GOLD_PER_SECTOR - earned;
        if (remaining <= 0) return 0;

        const basePerCell = Math.max(1, Math.floor(game.run.floorSafeGold || 1));
        const bonusMultiplier = getTotalGoldMultiplier() / GOLD_REWARD_SCALE;
        const gained = Math.min(remaining, Math.max(1, Math.round(cells * basePerCell * bonusMultiplier)));
        game.run.floorSafeGoldEarned = earned + gained;
        game.run.runGold = Math.max(0, Math.floor(game.run.runGold || 0)) + gained;
        el.goldPill.classList.remove("pop-anim");
        void el.goldPill.offsetWidth;
        el.goldPill.classList.add("pop-anim");
        return gained;
      }

      function addShield(amount = 1) {
        const requested = Math.max(0, Math.floor(Number(amount) || 0));
        const current = Math.min(MAX_SHIELDS, Math.max(0, Math.floor(game.run.shields || 0)));
        const added = Math.min(requested, MAX_SHIELDS - current);
        const overflow = requested - added;
        game.run.shields = current + added;
        const overflowGold = overflow * SHIELD_OVERFLOW_GOLD;
        if (overflowGold > 0 && game.kind === "roguelike") {
          game.run.runGold = Math.max(0, Math.floor(game.run.runGold || 0)) + overflowGold;
          el.goldPill.classList.remove("pop-anim");
          void el.goldPill.offsetWidth;
          el.goldPill.classList.add("pop-anim");
        }
        return { added, overflow, overflowGold };
      }

      function highlightHiddenMineCell(r, c) {
        if (game.cells[r][c] !== "hidden" || !game.puzzle.grid[r][c]) return false;
        if ((game.run.floorMineHintsUsed || 0) >= MAX_MINE_HINTS_PER_FLOOR) return false;
        if (!registerFloorAssistCell(r, c)) return false;
        game.run.floorMineHintsUsed = (game.run.floorMineHintsUsed || 0) + 1;
        const cell = cellEls[r] && cellEls[r][c];
        if (!cell) return false;
        cell.classList.add("mine-scout-highlight");
        setTimeout(() => cell.classList.remove("mine-scout-highlight"), 2600);
        return true;
      }

      function updateBoardSizing() {
        if (!game.puzzle) return;
        const rows = game.rows;
        const cols = game.cols;
        const rect = el.boardStage.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const appZoom = (el.app && parseFloat(window.getComputedStyle(el.app).zoom)) || 1;
        const rectW = rect.width / appZoom;
        const rectH = rect.height / appZoom;

        const maxRowClueLen = Math.max(...game.puzzle.rowClues.map(c => c.length));
        const maxColClueLen = Math.max(...game.puzzle.colClues.map(c => c.length));

        const compact = rectH < 300 || rectW < 320;
        const isLarge = Math.max(rows, cols) >= 10;
        const gap = Math.max(rows, cols) >= 8 || compact ? (isLarge ? 2 : 3) : 4;

        // Measure actual stage + frame chrome so tall boards (e.g. 9×15) never clip into bottom controls
        const stageCS = window.getComputedStyle(el.boardStage);
        const stagePadX = (parseFloat(stageCS.paddingLeft) || 0) + (parseFloat(stageCS.paddingRight) || 0);
        const stagePadY = (parseFloat(stageCS.paddingTop) || 0) + (parseFloat(stageCS.paddingBottom) || 0);
        const frameCS = el.boardFrame ? window.getComputedStyle(el.boardFrame) : null;
        const frameChromeX = frameCS
          ? (parseFloat(frameCS.paddingLeft) || 0) + (parseFloat(frameCS.paddingRight) || 0) +
            (parseFloat(frameCS.borderLeftWidth) || 0) + (parseFloat(frameCS.borderRightWidth) || 0)
          : (compact ? 16 : 26);
        const frameChromeY = frameCS
          ? (parseFloat(frameCS.paddingTop) || 0) + (parseFloat(frameCS.paddingBottom) || 0) +
            (parseFloat(frameCS.borderTopWidth) || 0) + (parseFloat(frameCS.borderBottomWidth) || 0)
          : (compact ? 16 : 26);

        const availW = Math.max(100, Math.floor(rectW - stagePadX - frameChromeX - 4));
        const availH = Math.max(100, Math.floor(rectH - stagePadY - frameChromeY - 6));

        const clueWRatio = Math.max(1.12, 0.48 + maxRowClueLen * 0.34);
        const clueHRatio = Math.max(1.08, 0.42 + maxColClueLen * 0.34);

        const cellFromW = (availW - gap * cols) / (cols + clueWRatio);
        const cellFromH = (availH - gap * rows) / (rows + clueHRatio);
        const maxCellPx = Math.max(rows, cols) <= 4 ? 60 : 54;
        let cellSize = Math.max(10, Math.min(maxCellPx, Math.floor(Math.min(cellFromW, cellFromH))));

        const getClueDimensions = (size) => {
          const fontSize = Math.max(isLarge ? 9 : 12, Math.min(17, size * (isLarge ? 0.42 : 0.37)));
          return {
            width: Math.max(20, Math.ceil(size * clueWRatio), Math.ceil(maxRowClueLen * fontSize * 0.68 + (maxRowClueLen - 1) * 4 + 9)),
            height: Math.max(20, Math.ceil(size * clueHRatio), Math.ceil(maxColClueLen * fontSize * 1.15 + (maxColClueLen - 1) + 7))
          };
        };
        let { width: clueW, height: clueH } = getClueDimensions(cellSize);

        // Guarantee grid never exceeds board-stage bounds on tall or extra-small screens
        while (cellSize > 8 && (clueW + cols * cellSize + gap * cols > availW || clueH + rows * cellSize + gap * rows > availH)) {
          cellSize--;
          ({ width: clueW, height: clueH } = getClueDimensions(cellSize));
        }

        const root = document.documentElement.style;
        root.setProperty("--cell-size", `${cellSize}px`);
        root.setProperty("--clue-w", `${clueW}px`);
        root.setProperty("--clue-h", `${clueH}px`);
        root.setProperty("--grid-gap", `${gap}px`);

        el.boardGrid.style.gridTemplateColumns = `${clueW}px repeat(${cols}, ${cellSize}px)`;
        el.boardGrid.style.gridTemplateRows = `${clueH}px repeat(${rows}, ${cellSize}px)`;
      }

      /* =========================================================
         GAME LAUNCHERS
         ========================================================= */
      function initGameSession(puzzle, tag, title, keepRunLives = false) {
        stopTimer();
        if (game.kind !== "tutorial" && typeof tutorialState !== "undefined") {
          if (tutorialState.active) {
            if (typeof markTutorialSeen === "function") markTutorialSeen();
          }
          tutorialState.active = false;
          tutorialState.savedGame = null;
          if (typeof clearTutorialSpots === "function") clearTutorialSpots();
          if (typeof hideOperatorBubble === "function") hideOperatorBubble();
        }
        game.rows = puzzle.rows;
        game.cols = puzzle.cols;
        game.puzzle = puzzle;
        game.run.floorGoldStart = game.run.runGold;
        const sectorKey = getRunSectorKey();
        if (game.run.floorSafeGoldSectorKey !== sectorKey) {
          game.run.floorSafeGoldEarned = 0;
          game.run.floorSafeGoldSectorKey = sectorKey;
        }
        game.status = "playing";
        if (!keepRunLives) {
          game.maxLives = MAX_LIVES + ((save.upgrades && save.upgrades.maxHp) || 0);
          game.lives = game.maxLives;
          game.hintsLeft = (save.upgrades && save.upgrades.startHint) || 0;
        }
        if (game.run.pendingCoffeeHint > 0) {
          game.hintsLeft += game.run.pendingCoffeeHint;
          game.run.pendingCoffeeHint = 0;
        }
        const assistRatio = game.kind === "roguelike"
          ? getFloorConfig(game.run.floor, getActivePlanet()).assistRatio
          : 0.30;
        game.run.floorAssistCap = Math.floor((puzzle.rows * puzzle.cols - puzzle.totalMines) * assistRatio);
        game.run.floorAssistCells = [];
        game.run.floorAutoFlagsUsed = 0;
        game.run.floorMineHintsUsed = 0;
        game.run.floorOverdriveUsed = false;
        game.run.floorComboBountyUsed = false;
        game.run.floorSteadyUsed = false;
        game.run.floorComboAnchorUsed = false;
        game.run.floorHintUsed = false;
        game.run.floorFirstHintDone = false;
        game.run.floorShatterUsed = false;
        game.run.floorSafeOpenedForPulse = 0;
        game.run.floorMirageUsed = false;
        game.run.floorMagnifierUsed = false;
        game.run.floorXrayLeft = Math.min(1, game.run.xrayStacks || 0);
        if (game.run.prismUsedSectorKey !== sectorKey) {
          game.run.prismUsedSectorKey = sectorKey;
          game.run.prismUsedThisFloor = false;
        }
        game.run.tookDamageThisFloor = false;
        game.run.floorFirstSafeBonus = game.run.pendingCopperCharm || 0;
        game.run.pendingCopperCharm = 0;
        if (game.run.safeZoneFloors > 0) {
          game.run.safeZoneFloors--;
          game.run.floorSafeZoneReady = true;
        } else {
          game.run.floorSafeZoneReady = false;
        }

        game.revealedSafe = 0;
        game.flaggedCount = 0;
        game.explodedCount = 0;
        game.seconds = 0;
        game.timerStarted = false;
        game.pendingDraftCardIds = null;
        game.completedRows = Array(puzzle.rows).fill(false);
        game.completedCols = Array(puzzle.cols).fill(false);
        game.run.carryComboNext = false;
        if (keepRunLives && game.kind === "roguelike") {
          // Combo carries across sectors; it only resets on an unshielded hit or a new run.
          game.combo = Math.max(0, game.combo || 0);
        } else {
          game.combo = 0;
        }
        game.cells = Array.from({ length: puzzle.rows }, () => Array(puzzle.cols).fill("hidden"));
        game.rewardedSafe = Array.from({ length: puzzle.rows }, () => Array(puzzle.cols).fill(false));
        game.rewardedFlag = Array.from({ length: puzzle.rows }, () => Array(puzzle.cols).fill(false));

        if (game.run.floor > (save.stats.bestFloor || 0)) {
          save.stats.bestFloor = game.run.floor;
          persistSave();
        }
        if (game.kind === "roguelike") {
          const ap = getActivePlanet();
          const pr = getPlanetRecord(ap.id);
          if (game.run.floor > (pr.bestSector || 0)) {
            updatePlanetRecord(ap.id, { bestSector: game.run.floor });
          }
        }

        updateGameHeaderLabels();
        el.endOverlay.classList.remove("visible");
        el.rewardOverlay.classList.remove("visible");
        el.pauseOverlay.classList.remove("visible");
        el.resultBanner.classList.remove("visible");
        el.boardFrame.classList.remove("paused-blur");

        // Reset mode to DIG cleanly on new floor
        game.mode = "dig";
        el.btnModeDig.classList.add("active");
        el.btnModeDig.setAttribute("aria-checked", "true");
        el.btnModeFlag.classList.remove("active");
        el.btnModeFlag.setAttribute("aria-checked", "false");
        el.boardFrame.classList.remove("mode-flag");

        renderHearts();
        updateComboUI(false);
        updateHUD();
        navigateTo("game");
        buildBoardDOM();
        applyFloorStartUpgrades();
        if (game.status === "playing") saveActiveRun();
      }

      function startRoguelikeRun() {
        settleRunGold();
        const skipAqua = Number(save.upgrades.skipAqua || 0) > 0 &&
          Boolean(save.upgrades.skipAquaEnabled) &&
          hasCompletedAqua();
        const targetPlanet = skipAqua ? (getNextPlanet(PLANETS[0].id) || PLANETS[0]) : PLANETS[0];
        clearActiveRun();
        game.kind = "roguelike";
        resetRoguelikeRun();
        game.hintsLeft += 1; // Every Run starts with 1 free Hint charge
        game.run.planetId = targetPlanet.id;
        game.run.skipAquaUsed = skipAqua;
        PLANETS.forEach(p => updatePlanetRecord(p.id, { checkpointFloor: null, checkpointUsed: false }));
        if (skipAqua) {
          game.hintsLeft += SKIP_AQUA_START_HINTS;
          if (!save.upgrades.skipAquaGoldClaimed) {
            addGold(SKIP_AQUA_START_GOLD);
            save.upgrades.skipAquaGoldClaimed = true;
            persistSave();
          }
        }
        const cfg = getFloorConfig(1, targetPlanet);
        const puzzle = generateSolvablePuzzle(cfg.rows, cfg.cols, Math.random, cfg);
        initGameSession(puzzle, "", "", true);
      }

      let sectorTransitioning = false;
      let sectorTransitionFailsafe = null;
      const devElevatorConfig = { scale: 0.84, slideMs: 820 };

      function runWithSectorTransition(onSwap, forcePreview = false) {
        const frame = el && el.boardFrame;
        const stage = frame && frame.parentElement;
        const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!frame || !stage || (!forcePreview && game.kind !== "roguelike") || reduced || sectorTransitioning) {
          if (typeof onSwap === "function") onSwap();
          return;
        }
        sectorTransitioning = true;
        const elevScale = Math.max(0.7, Math.min(0.95, Number(devElevatorConfig.scale) || 0.84));
        const slideMs = Math.max(250, Math.min(1400, Number(devElevatorConfig.slideMs) || 820));
        frame.style.setProperty("--elev-scale", String(elevScale));
        if (sectorTransitionFailsafe) clearTimeout(sectorTransitionFailsafe);
        const armFailsafe = (ms) => {
          if (sectorTransitionFailsafe) clearTimeout(sectorTransitionFailsafe);
          sectorTransitionFailsafe = setTimeout(() => {
            stage.querySelectorAll(".elevator-viewport, .sector-title-card").forEach(n => n.remove());
            frame.classList.remove("elev-phase1", "elev-phase3");
            frame.style.visibility = "";
            frame.style.pointerEvents = "";
            sectorTransitioning = false;
            sectorTransitionFailsafe = null;
          }, ms);
        };
        armFailsafe(260 + slideMs + 900);

        // Stage 1 (0–200ms): pull outgoing board back to scale(0.84)
        frame.classList.remove("elev-phase1", "elev-phase3");
        void frame.offsetWidth;
        frame.classList.add("elev-phase1");

        setTimeout(() => {
          if (!sectorTransitioning) return;
          const stageH = Math.max(stage.clientHeight || 0, 360);
          const distPx = Math.round(stageH * 1.1);

          const makeCar = (cls, sourceFrame) => {
            const w = sourceFrame.offsetWidth;
            const h = sourceFrame.offsetHeight;
            const left = sourceFrame.offsetLeft;
            const top = sourceFrame.offsetTop;
            const car = sourceFrame.cloneNode(true);
            car.removeAttribute("id");
            car.classList.remove("elev-phase1", "elev-phase3");
            car.classList.add(cls);
            car.setAttribute("aria-hidden", "true");
            car.style.margin = "0";
            car.style.visibility = "visible";
            car.style.left = `${left}px`;
            car.style.top = `${top}px`;
            car.style.width = `${w}px`;
            car.style.height = `${h}px`;
            car.style.setProperty("--elev-scale", String(elevScale));
            car.style.setProperty("--elev-dist", `${distPx}px`);
            car.style.setProperty("--elev-slide-ms", `${slideMs}ms`);
            car.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
            return car;
          };

          const outCar = makeCar("elevator-car-out", frame);

          if (typeof onSwap === "function") onSwap();
          void frame.offsetWidth;

          const inCar = makeCar("elevator-car-in", frame);

          // Stage 2 (200–750ms): clipped strictly inside #boardStage so HUD is never covered
          const viewport = document.createElement("div");
          viewport.className = "elevator-viewport";
          if (!forcePreview && game.run && Number.isFinite(game.run.floor)) {
            const chip = document.createElement("div");
            chip.className = "elevator-floor-chip";
            const nextF = game.run.floor;
            const prevF = Math.max(1, nextF - 1);
            chip.textContent = `${String(prevF).padStart(2, "0")} ▲ ${String(nextF).padStart(2, "0")}`;
            viewport.appendChild(chip);
          }
          viewport.append(outCar, inCar);
          if (typeof Sound !== "undefined" && typeof Sound.planetCue === "function" && game.run) {
            Sound.planetCue(game.run.planetId || "aqua_01");
          }

          const prevVis = frame.style.visibility;
          frame.style.visibility = "hidden";
          frame.style.pointerEvents = "none";
          stage.appendChild(viewport);

          // Brief sector title card (SECTOR 03 · AQUA-01)
          stage.querySelectorAll(".sector-title-card").forEach(n => n.remove());
          if (game.run && Number.isFinite(game.run.floor)) {
            const planet = getActivePlanet();
            const planetCode = getPlanetCode(planet);
            const titleCard = document.createElement("div");
            titleCard.className = "sector-title-card";
            titleCard.setAttribute("aria-hidden", "true");
            titleCard.textContent = t("sectorTitleCard", {
              n: String(game.run.floor).padStart(2, "0"),
              p: planetCode
            });
            stage.appendChild(titleCard);
            setTimeout(() => { if (titleCard.parentNode) titleCard.remove(); }, 1250);
          }

          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!sectorTransitioning) return;
            viewport.classList.add("is-sliding");
            armFailsafe(slideMs + 600);

            setTimeout(() => {
              if (!sectorTransitioning) return;
              viewport.remove();
              frame.style.visibility = prevVis;
              frame.style.pointerEvents = "";
              // Stage 3: zoom incoming board back to scale(1)
              frame.classList.remove("elev-phase1");
              void frame.offsetWidth;
              frame.classList.add("elev-phase3");

              setTimeout(() => {
                if (sectorTransitionFailsafe) { clearTimeout(sectorTransitionFailsafe); sectorTransitionFailsafe = null; }
                frame.classList.remove("elev-phase3");
                sectorTransitioning = false;
              }, 330);
            }, slideMs + 16);
          }));
        }, 260);
      }

      function testElevatorTransition() {
        if (el.pauseOverlay && el.pauseOverlay.classList.contains("visible")) {
          if (typeof closePause === "function") closePause();
        }
        if (el.settingsOverlay && el.settingsOverlay.classList.contains("visible")) {
          el.settingsOverlay.classList.remove("visible");
        }
        runWithSectorTransition(null, true);
      }

      function advanceToNextFloor() {
        let enteredPlanet = null;
        const nextPlanet = game.run.pendingPlanetAdvance ? getNextPlanet(game.run.planetId) : null;
        game.run.pendingPlanetAdvance = false;
        if (nextPlanet) {
          // Expedition step: keep the run (gold, hints, cards, upgrades) and move to the next planet's Sector 01
          const prevPlanet = getActivePlanet();
          const prevPlanetId = prevPlanet.id;
          const doAdvance = () => {
            game.run.planetId = nextPlanet.id;
            game.run.floor = 1;
            game.run.checkpointFloor = null;
            updatePlanetRecord(prevPlanetId, { checkpointFloor: null });
            const cfg = getFloorConfig(game.run.floor, getActivePlanet());
            const puzzle = generateSolvablePuzzle(cfg.rows, cfg.cols, Math.random, cfg, (game.run.safeZoneFloors || 0) > 0);
            initGameSession(puzzle, "", "", true);
            setTimeout(() => {
              if (game.run && game.run.planetId === nextPlanet.id && appState.activeScreen === "game") {
                showToast(t("planetToastEntered", { code: getPlanetCode(nextPlanet), name: t(nextPlanet.nameKey) }), 2600);
              }
            }, 1200);
          };
          if (typeof showPlanetTransitionCard === "function") {
            showPlanetTransitionCard(prevPlanet, nextPlanet, doAdvance);
          } else {
            doAdvance();
          }
          return;
        }
        const nextFloor = game.run.floor + 1;
        const cfg = getFloorConfig(nextFloor, getActivePlanet());
        const nextPuzzle = generateSolvablePuzzle(cfg.rows, cfg.cols, Math.random, cfg, (game.run.safeZoneFloors || 0) > 0);
        runWithSectorTransition(() => {
          game.run.floor = nextFloor;
          initGameSession(nextPuzzle, "", "", true);
        });
      }

      function launchEndlessRecordGame(floor = 1) {
        if (typeof isCampaignCompleted === "function" && !isCampaignCompleted()) return;
        settleRunGold();
        const f = Math.max(1, Math.floor(floor || 1));
        game.kind = "endless_record";
        resetRoguelikeRun();
        game.run.endlessRecordFloor = f;
        game.run.floor = f;
        const rows = Math.min(13, 6 + Math.floor((f - 1) / 2));
        const cols = Math.min(9, 6 + Math.floor((f - 1) / 3));
        const ratio = Math.min(0.48, 0.22 + (f - 1) * 0.025);
        const puzzle = generateSolvablePuzzle(rows, cols, Math.random, {
          rows, cols, mineRatioMin: Math.max(0.15, ratio - 0.02), mineRatioMax: Math.min(0.5, ratio + 0.02)
        });
        initGameSession(puzzle, t("endlessRecBadge", { n: f }), `${cols}×${rows}`, f > 1);
        updateHUD();
      }

      function getPlanetModifierText(planetId) {
        if (planetId === "desert_02") return t("planetModDesert");
        if (planetId === "bio_03") return t("planetModBio");
        if (planetId === "volkan_04") return t("planetModVolkan");
        if (planetId === "cyber_05") return t("planetModCyber");
        return t("planetModAqua");
      }

      function generateTutorialPuzzle() {
        // Fixed, fair 5x5 interactive training board with plenty of safe 0 rows for Sweep practice:
        // Row 0: [0,0,0,0,0] -> clue [0]
        // Row 1: [0,0,0,0,0] -> clue [0]  (Sweep lane!)
        // Row 2: [0,0,1,0,0] -> clue [1]
        // Row 3: [1,0,0,0,0] -> clue [1]
        // Row 4: [0,0,0,1,1] -> clue [2]
        const grid = [
          [false, false, false, false, false],
          [false, false, false, false, false],
          [false, false, true,  false, false],
          [true,  false, false, false, false],
          [false, false, false, true,  true]
        ];
        return buildPuzzleObject(grid, 5, 5, [0, 0]);
      }

      function getVolkanComboBonus(combo) {
        if (game.kind !== "roguelike" || !game.run || game.run.planetId !== "volkan_04") return 0;
        return (combo >= 6 && combo % 6 === 0) ? 1 : 0;
      }

      function getBioGoldNodeKeys(puzzle) {
        return new Set();
      }

      function launchDailyChallenge() {
        const remMs = getDailyCooldownRemainingMs();
        if (remMs > 0) {
          showToast(t("dailyCooldownToast", { time: formatTime(Math.ceil(remMs / 1000)) }));
          return;
        }
        game.kind = "daily";
        game.dailyKey = getTodayKey();
        resetRoguelikeRun();
        const puzzle = generateDailyPuzzle(game.dailyKey);
        initGameSession(puzzle, "", "", true);
      }

      function launchEndlessGame(size, increment = false) {
        game.kind = "endless";
        resetRoguelikeRun();
        if (increment) game.endlessCount++;
        else game.endlessCount = 1;
        const dimensions = String(size).split("x").map(Number);
        const cols = Math.max(4, Math.min(9, dimensions.length > 1 ? dimensions[0] : Number(size) || 6));
        const rows = Math.max(4, Math.min(15, dimensions.length > 1 ? dimensions[1] : Number(size) || 6));
        const puzzle = generateSolvablePuzzle(rows, cols, Math.random, 0.5);
        initGameSession(puzzle, "", "", true);
      }

      function closeModeResumePrompt() {
        el.modeResumeOverlay.classList.remove("visible");
        pendingModeLaunch = null;
      }

      function launchRequestedMode(kind, size) {
        if (kind === "daily") launchDailyChallenge();
        else if (kind === "endless") launchEndlessGame(size, false);
      }

      function requestModeLaunch(kind, size = null) {
        if (kind === "daily") {
          const remMs = getDailyCooldownRemainingMs();
          if (remMs > 0) {
            showToast(t("dailyCooldownToast", { time: formatTime(Math.ceil(remMs / 1000)) }));
            return;
          }
        }
        const saved = kind === "daily" ? loadDailySave() : loadFreePlaySave();
        if (!saved) {
          launchRequestedMode(kind, size);
          return;
        }

        pendingModeLaunch = { kind, size };
        el.modeResumeTitle.textContent = t("modeResumeTitle");
        el.modeResumeSub.textContent = t(kind === "daily" ? "dailyResumeSub" : "freePlayResumeSub");
        el.modeResumeDesc.textContent = kind === "daily"
          ? t("dailyResumeDesc")
          : t("freePlayResumeDesc", { size: String(size || "6x6").replace("x", "×") });
        el.modeResumeOverlay.classList.add("visible");
      }

      function restartCurrentGame() {
        if (game.kind === "endless") {
          launchEndlessGame(`${game.cols}x${game.rows}`, false);
          return;
        }
        startRoguelikeRun();
      }

      function handleEndPrimaryAction() {
        el.endOverlay.classList.remove("visible");
        if (game.status === "won") {
          if (game.kind === "daily") {
            navigateTo("home");
            return;
          }
          if (game.run.pendingPlanetVictory) {
            game.run.pendingPlanetVictory = false;
            if (game.run.expeditionComplete) {
              // Whole expedition finished: begin a fresh run from AQUA-01
              startRoguelikeRun();
              return;
            }
            game.run.pendingPlanetAdvance = true;
            saveActiveRun();
            showRewardDraftModal();
            return;
          }
          el.rewardOverlay.classList.add("visible");
          return;
        }
        if (game.run.pendingPhoenixRevive) {
          reviveWithPhoenix();
          return;
        }
        if (game.run.pendingCheckpointRespawn && game.run.checkpointFloor !== null) {
          respawnAtCheckpoint();
          return;
        }
        if (game.kind === "daily") {
          const remMs = getDailyCooldownRemainingMs();
          if (remMs > 0) {
            showToast(t("dailyCooldownToast", { time: formatTime(Math.ceil(remMs / 1000)) }));
            return;
          }
          launchDailyChallenge();
          return;
        }
        if (game.kind === "endless") {
          launchEndlessGame(`${game.cols}x${game.rows}`, false);
          return;
        }
        startRoguelikeRun();
      }

