import React, { useState, useEffect, useRef, useCallback } from 'react';

const SIZE = 4;
const TILE_SIZE = 85;
const GAP = 10;

function createEmptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function addRandomTile(grid) {
  const empty = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return { grid, newTile: null };
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newGrid = grid.map(row => [...row]);
  newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
  return { grid: newGrid, newTile: { r, c } };
}

function initGrid() {
  let grid = createEmptyGrid();
  const { grid: g1 } = addRandomTile(grid);
  const { grid: g2 } = addRandomTile(g1);
  return g2;
}

function slideRow(row) {
  let arr = row.filter(x => x !== 0);
  let score = 0;
  let merged = [];
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] === arr[i + 1]) {
      arr[i] *= 2;
      score += arr[i];
      merged.push(i);
      arr.splice(i + 1, 1);
    }
  }
  while (arr.length < SIZE) arr.push(0);
  return { result: arr, score, merged };
}

function moveLeft(grid) {
  let totalScore = 0;
  const newGrid = grid.map(row => {
    const { result, score } = slideRow([...row]);
    totalScore += score;
    return result;
  });
  return { grid: newGrid, score: totalScore };
}

function moveRight(grid) {
  let totalScore = 0;
  const newGrid = grid.map(row => {
    const { result, score } = slideRow([...row].reverse());
    totalScore += score;
    return result.reverse();
  });
  return { grid: newGrid, score: totalScore };
}

function moveUp(grid) {
  let totalScore = 0;
  const newGrid = grid.map(row => [...row]);
  for (let c = 0; c < SIZE; c++) {
    const col = [];
    for (let r = 0; r < SIZE; r++) col.push(grid[r][c]);
    const { result, score } = slideRow(col);
    totalScore += score;
    for (let r = 0; r < SIZE; r++) newGrid[r][c] = result[r];
  }
  return { grid: newGrid, score: totalScore };
}

function moveDown(grid) {
  let totalScore = 0;
  const newGrid = grid.map(row => [...row]);
  for (let c = 0; c < SIZE; c++) {
    const col = [];
    for (let r = 0; r < SIZE; r++) col.push(grid[r][c]);
    col.reverse();
    const { result, score } = slideRow(col);
    totalScore += score;
    const reversed = result.reverse();
    for (let r = 0; r < SIZE; r++) newGrid[r][c] = reversed[r];
  }
  return { grid: newGrid, score: totalScore };
}

function gridsEqual(a, b) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

function canMove(grid) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (c < SIZE - 1 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < SIZE - 1 && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

function getMaxTile(grid) {
  let max = 0;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] > max) max = grid[r][c];
    }
  }
  return max;
}

const TILE_COLORS = {
  0: '#cdc1b4',
  2: '#eee4da',
  4: '#ede0c8',
  8: '#f2b179',
  16: '#f59563',
  32: '#f67c5f',
  64: '#f65e3b',
  128: '#edcf72',
  256: '#edcc61',
  512: '#edc850',
  1024: '#edc53f',
  2048: '#edc22e',
};

function getTileColor(val) {
  return TILE_COLORS[val] || '#3c3a32';
}

function getTextColor(val) {
  return val <= 4 ? '#776e65' : '#f9f6f2';
}

function getFontSize(val) {
  if (val >= 1024) return '1.8rem';
  if (val >= 128) return '2.2rem';
  return '2.5rem';
}

export default function Game2048({ onFinish, onResult }) {
  const [grid, setGrid] = useState(initGrid);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [timer, setTimer] = useState(0);
  const [animatingTiles, setAnimatingTiles] = useState({});
  const [newTilePos, setNewTilePos] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const doMove = useCallback((moveFn) => {
    if (gameOver) return;
    setGrid(prevGrid => {
      const { grid: newGrid, score: moveScore } = moveFn(prevGrid);
      if (gridsEqual(prevGrid, newGrid)) return prevGrid;

      // Find merged tiles for animation
      const merged = {};
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (newGrid[r][c] > 0 && newGrid[r][c] !== prevGrid[r][c] && prevGrid[r][c] !== 0) {
            merged[`${r}-${c}`] = true;
          }
        }
      }
      setAnimatingTiles(merged);
      setTimeout(() => setAnimatingTiles({}), 150);

      const { grid: withTile, newTile } = addRandomTile(newGrid);
      if (newTile) {
        setNewTilePos(newTile);
        setTimeout(() => setNewTilePos(null), 200);
      }

      setScore(s => {
        const newScore = s + moveScore;
        setBestScore(b => Math.max(b, newScore));
        return newScore;
      });
      if (getMaxTile(withTile) >= 2048 && !won) {
        setWon(true);
      }
      if (!canMove(withTile)) {
        setGameOver(true);
        clearInterval(timerRef.current);
        setScore(s => {
          if (onResult) onResult({ gameType: '2048', timeSeconds: timer, score: s + moveScore });
          return s;
        });
      }
      return withTile;
    });
  }, [gameOver, won, timer, onResult]);

  useEffect(() => {
    const handleKey = (e) => {
      if (gameOver) return;
      switch (e.key) {
        case 'ArrowLeft': e.preventDefault(); doMove(moveLeft); break;
        case 'ArrowRight': e.preventDefault(); doMove(moveRight); break;
        case 'ArrowUp': e.preventDefault(); doMove(moveUp); break;
        case 'ArrowDown': e.preventDefault(); doMove(moveDown); break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [doMove, gameOver]);

  const touchStart = useRef(null);
  const handleTouchStart = (e) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    if (Math.max(absDx, absDy) < 30) return;
    if (absDx > absDy) {
      doMove(dx > 0 ? moveRight : moveLeft);
    } else {
      doMove(dy > 0 ? moveDown : moveUp);
    }
    touchStart.current = null;
  };

  const handleRestart = () => {
    setGrid(initGrid());
    setScore(0);
    setGameOver(false);
    setWon(false);
    setTimer(0);
    setAnimatingTiles({});
    setNewTilePos(null);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const gridSize = SIZE * TILE_SIZE + (SIZE + 1) * GAP;

  return (
    <div className="card game-card">
      <div className="game-header">
        <span className="game-title">2048</span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="score-box">
            <div className="score-label">SCORE</div>
            <div className="score-value">{score}</div>
          </div>
          <div className="score-box">
            <div className="score-label">BEST</div>
            <div className="score-value">{bestScore}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>{formatTime(timer)}</span>
          <button className="btn btn-warning" onClick={() => { clearInterval(timerRef.current); if (onResult) onResult({ gameType: '2048', timeSeconds: timer, score }); onFinish(); }} style={{ fontSize: '0.9rem', padding: '8px 14px' }}>Exit</button>
        </div>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          background: '#bbada0',
          borderRadius: 12,
          padding: GAP,
          margin: '0 auto',
          width: gridSize,
          height: gridSize,
          position: 'relative',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
        }}
      >
        {/* Background cells */}
        {Array.from({ length: SIZE }).map((_, r) =>
          Array.from({ length: SIZE }).map((_, c) => (
            <div
              key={`bg-${r}-${c}`}
              style={{
                position: 'absolute',
                left: GAP + c * (TILE_SIZE + GAP),
                top: GAP + r * (TILE_SIZE + GAP),
                width: TILE_SIZE,
                height: TILE_SIZE,
                borderRadius: 8,
                background: '#cdc1b4',
              }}
            />
          ))
        )}
        {/* Tiles */}
        {grid.map((row, r) =>
          row.map((val, c) => {
            if (val === 0) return null;
            const isAnimating = animatingTiles[`${r}-${c}`];
            const isNew = newTilePos && newTilePos.r === r && newTilePos.c === c;
            return (
              <div
                key={`tile-${r}-${c}`}
                style={{
                  position: 'absolute',
                  left: GAP + c * (TILE_SIZE + GAP),
                  top: GAP + r * (TILE_SIZE + GAP),
                  width: TILE_SIZE,
                  height: TILE_SIZE,
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: getTileColor(val),
                  fontSize: getFontSize(val),
                  fontWeight: 700,
                  color: getTextColor(val),
                  transition: 'left 0.12s ease-out, top 0.12s ease-out',
                  transform: isAnimating ? 'scale(1.15)' : isNew ? 'scale(0)' : 'scale(1)',
                  animation: isNew ? 'tileAppear 0.2s ease-out forwards' : isAnimating ? 'tilePop 0.15s ease-out' : 'none',
                  zIndex: isAnimating ? 2 : 1,
                }}
              >
                {val}
              </div>
            );
          })
        )}
        {gameOver && (
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(238,228,218,0.85)', borderRadius: 12,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            animation: 'fadeIn 0.3s ease-out',
          }}>
            <h2 style={{ color: '#776e65', marginBottom: 10, fontSize: '2rem' }}>Game Over!</h2>
            <p style={{ fontWeight: 700, fontSize: '1.5rem', color: '#776e65' }}>Score: {score}</p>
          </div>
        )}
        {won && !gameOver && (
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(237,194,46,0.6)', borderRadius: 12,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            animation: 'fadeIn 0.3s ease-out',
          }}>
            <h2 style={{ color: '#fff', marginBottom: 10, fontSize: '2.5rem' }}>You Win!</h2>
            <button className="btn btn-primary" onClick={() => setWon(false)} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>Keep Playing</button>
          </div>
        )}
      </div>

      <div className="game-controls">
        <button className="btn btn-primary" onClick={handleRestart} style={{ fontSize: '1rem', padding: '10px 20px' }}>New Game</button>
        {gameOver && <button className="btn btn-success" onClick={onFinish} style={{ fontSize: '1rem', padding: '10px 20px' }}>Done</button>}
      </div>
      <p className="game-hint">Use arrow keys or swipe to move tiles</p>

      <style>{`
        @keyframes tileAppear {
          0% { transform: scale(0); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        @keyframes tilePop {
          0% { transform: scale(1); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
