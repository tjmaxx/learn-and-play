import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 50;
const CELL_SIZE = 10;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;
const OBSTACLE_COUNT = 40;

// Direction vectors: [row, col]
const DIRS = [[0,1],[1,0],[0,-1],[-1,0]];

// Generate maze using recursive backtracking (DFS)
function generateMaze() {
  // walls[r][c] = {top, right, bottom, left}
  const walls = Array.from({length: GRID_SIZE}, () =>
    Array.from({length: GRID_SIZE}, () => ({top:true, right:true, bottom:true, left:true}))
  );
  const visited = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(false));

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Iterative DFS to avoid stack overflow on 50x50
  const stack = [{r: 0, c: 0}];
  visited[0][0] = true;
  while (stack.length > 0) {
    const {r, c} = stack[stack.length - 1];
    const neighbors = shuffle([[r-1,c,'top','bottom'],[r+1,c,'bottom','top'],[r,c-1,'left','right'],[r,c+1,'right','left']]);
    let found = false;
    for (const [nr, nc, wall, oppWall] of neighbors) {
      if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && !visited[nr][nc]) {
        visited[nr][nc] = true;
        walls[r][c][wall] = false;
        walls[nr][nc][oppWall] = false;
        stack.push({r: nr, c: nc});
        found = true;
        break;
      }
    }
    if (!found) stack.pop();
  }

  return walls;
}

// BFS to find solution path
function solveMaze(walls) {
  const visited = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(false));
  const parent = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(null));
  const queue = [{r:0, c:0}];
  visited[0][0] = true;

  const wallCheck = [
    (r,c) => !walls[r][c].right,   // move right: col+1
    (r,c) => !walls[r][c].bottom,   // move down: row+1
    (r,c) => !walls[r][c].left,     // move left: col-1
    (r,c) => !walls[r][c].top,      // move up: row-1
  ];

  while (queue.length > 0) {
    const {r, c} = queue.shift();
    if (r === GRID_SIZE-1 && c === GRID_SIZE-1) break;
    const moves = [[r,c+1,0],[r+1,c,1],[r,c-1,2],[r-1,c,3]];
    for (const [nr, nc, di] of moves) {
      if (nr>=0 && nr<GRID_SIZE && nc>=0 && nc<GRID_SIZE && !visited[nr][nc] && wallCheck[di](r,c)) {
        visited[nr][nc] = true;
        parent[nr][nc] = {r, c};
        queue.push({r:nr, c:nc});
      }
    }
  }

  const path = [];
  let cur = {r: GRID_SIZE-1, c: GRID_SIZE-1};
  while (cur) {
    path.push(cur);
    cur = parent[cur.r][cur.c];
  }
  return new Set(path.map(p => `${p.r},${p.c}`));
}

// Place obstacles on non-critical cells
function placeObstacles(walls, solutionPath) {
  const obstacles = new Set();
  let attempts = 0;
  while (obstacles.size < OBSTACLE_COUNT && attempts < 5000) {
    const r = Math.floor(Math.random() * GRID_SIZE);
    const c = Math.floor(Math.random() * GRID_SIZE);
    const key = `${r},${c}`;
    if (!solutionPath.has(key) && !(r===0&&c===0) && !(r===GRID_SIZE-1&&c===GRID_SIZE-1)) {
      obstacles.add(key);
    }
    attempts++;
  }
  return obstacles;
}

// Get neighbors (cells reachable without walls)
function getNeighbors(walls, r, c) {
  const n = [];
  if (!walls[r][c].top && r > 0) n.push({r:r-1,c});
  if (!walls[r][c].bottom && r < GRID_SIZE-1) n.push({r:r+1,c});
  if (!walls[r][c].left && c > 0) n.push({r,c:c-1});
  if (!walls[r][c].right && c < GRID_SIZE-1) n.push({r,c:c+1});
  return n;
}

// Check if cell is an intersection (more than 2 open directions)
function isIntersection(walls, r, c) {
  return getNeighbors(walls, r, c).length > 2;
}


export default function MazeGame({ onFinish, onResult }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const [gameState, setGameState] = useState('playing');
  const [showVisited, setShowVisited] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [timer, setTimer] = useState(0);
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  // Game data refs (avoid re-renders on every move)
  const mazeRef = useRef(null);
  const solutionRef = useRef(null);
  const obstaclesRef = useRef(null);
  const playerRef = useRef({r:0, c:0});
  const visitedRef = useRef(new Set(['0,0']));
  const movingRef = useRef(false);
  const dirRef = useRef(null);

  const initMaze = useCallback(() => {
    const walls = generateMaze();
    const solution = solveMaze(walls);
    const obstacles = placeObstacles(walls, solution);
    mazeRef.current = walls;
    solutionRef.current = solution;
    obstaclesRef.current = obstacles;
    playerRef.current = {r:0, c:0};
    visitedRef.current = new Set(['0,0']);
    movingRef.current = false;
    dirRef.current = null;
  }, []);

  // Initialize maze on mount
  useEffect(() => { initMaze(); }, [initMaze]);

  // Timer
  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [gameState]);

  // Draw the maze
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mazeRef.current) return;
    const ctx = canvas.getContext('2d');
    const walls = mazeRef.current;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw visited path
    if (showVisited) {
      visitedRef.current.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        ctx.fillStyle = 'rgba(102, 126, 234, 0.3)';
        ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      });
    }

    // Draw solution overlay
    if (showAnswer && solutionRef.current) {
      solutionRef.current.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
        ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      });
    }

    // Draw obstacles
    if (obstaclesRef.current) {
      obstaclesRef.current.forEach(key => {
        const [r, c] = key.split(',').map(Number);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(c * CELL_SIZE + 2, r * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
      });
    }

    // Draw exit
    ctx.fillStyle = '#2ecc71';
    ctx.fillRect((GRID_SIZE-1)*CELL_SIZE, (GRID_SIZE-1)*CELL_SIZE, CELL_SIZE, CELL_SIZE);

    // Draw walls
    ctx.strokeStyle = '#4a4a6a';
    ctx.lineWidth = 1;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const x = c * CELL_SIZE;
        const y = r * CELL_SIZE;
        if (walls[r][c].top) { ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+CELL_SIZE,y); ctx.stroke(); }
        if (walls[r][c].right) { ctx.beginPath(); ctx.moveTo(x+CELL_SIZE,y); ctx.lineTo(x+CELL_SIZE,y+CELL_SIZE); ctx.stroke(); }
        if (walls[r][c].bottom) { ctx.beginPath(); ctx.moveTo(x,y+CELL_SIZE); ctx.lineTo(x+CELL_SIZE,y+CELL_SIZE); ctx.stroke(); }
        if (walls[r][c].left) { ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+CELL_SIZE); ctx.stroke(); }
      }
    }

    // Draw player
    const {r, c} = playerRef.current;
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(c*CELL_SIZE + CELL_SIZE/2, r*CELL_SIZE + CELL_SIZE/2, CELL_SIZE/2 - 1, 0, Math.PI*2);
    ctx.fill();

    animRef.current = requestAnimationFrame(draw);
  }, [showVisited, showAnswer]);

  useEffect(() => {
    if (gameState === 'playing') {
      animRef.current = requestAnimationFrame(draw);
    }
    return () => cancelAnimationFrame(animRef.current);
  }, [gameState, draw]);

  // Movement logic
  const movePlayer = useCallback((dr, dc) => {
    if (gameState !== 'playing' || !mazeRef.current) return;
    const walls = mazeRef.current;

    const canMove = (r, c, dr2, dc2) => {
      if (dr2 === -1) return !walls[r][c].top;
      if (dr2 === 1) return !walls[r][c].bottom;
      if (dc2 === -1) return !walls[r][c].left;
      if (dc2 === 1) return !walls[r][c].right;
      return false;
    };

    let {r, c} = playerRef.current;

    // Move continuously until wall, intersection, obstacle, or exit
    const step = () => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE) return false;
      if (!canMove(r, c, dr, dc)) return false;

      r = nr;
      c = nc;
      const key = `${r},${c}`;
      visitedRef.current.add(key);
      playerRef.current = {r, c};

      // Hit obstacle
      if (obstaclesRef.current.has(key)) {
        setGameState('lost');
        clearInterval(timerRef.current);
        return false;
      }

      // Reached exit
      if (r === GRID_SIZE-1 && c === GRID_SIZE-1) {
        setGameState('won');
        clearInterval(timerRef.current);
        return false;
      }

      // Stop at intersection
      if (isIntersection(walls, r, c)) return false;

      return true;
    };

    while (step()) {}
  }, [gameState]);

  // Keyboard handler
  useEffect(() => {
    const handleKey = (e) => {
      if (gameState !== 'playing') return;
      switch (e.key) {
        case 'ArrowUp': e.preventDefault(); movePlayer(-1, 0); break;
        case 'ArrowDown': e.preventDefault(); movePlayer(1, 0); break;
        case 'ArrowLeft': e.preventDefault(); movePlayer(0, -1); break;
        case 'ArrowRight': e.preventDefault(); movePlayer(0, 1); break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, movePlayer]);

  const getStars = (seconds) => {
    if (seconds <= 60) return 3;
    if (seconds <= 120) return 2;
    return 1;
  };

  const handlePlayAgain = () => {
    initMaze();
    setShowAnswer(false);
    setGameState('playing');
    setTimer(0);
  };

  // Add to history when won
  useEffect(() => {
    if (gameState === 'won') {
      setHistory(h => [...h, { time: timer, stars: getStars(timer) }]);
      if (onResult) onResult({ gameType: 'maze', timeSeconds: timer, score: getStars(timer) });
    }
  }, [gameState]);

  const bestTime = history.length > 0 ? Math.min(...history.map(h => h.time)) : null;
  const formatTime = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;

  // Game over (lost)
  if (gameState === 'lost') {
    return (
      <div className="card game-card">
        <div className="game-complete">
          <h2 style={{ color: '#e74c3c', fontSize: '2rem' }}>You hit an obstacle!</h2>
          <p style={{ fontSize: '1.2rem', color: '#666', margin: '16px 0' }}>Time: {formatTime(timer)}</p>
          <div className="game-controls">
            <button className="btn btn-primary" onClick={handlePlayAgain} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>Play Again</button>
            <button className="btn btn-warning" onClick={onFinish} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>Exit</button>
          </div>
        </div>
      </div>
    );
  }

  // Game won
  if (gameState === 'won') {
    const stars = getStars(timer);
    return (
      <div className="card game-card">
        <div className="game-complete">
          <h2 style={{ color: '#2ecc71', fontSize: '2rem' }}>You escaped the maze!</h2>
          <p style={{ fontSize: '1.3rem', margin: '16px 0' }}>Time: {formatTime(timer)}</p>
          <p style={{ fontSize: '2.5rem', margin: '12px 0' }}>{'⭐'.repeat(stars)}</p>
          {bestTime !== null && <p style={{ fontSize: '1.1rem', color: '#667eea' }}>Best time: {formatTime(bestTime)}</p>}
          <p style={{ fontSize: '1rem', color: '#666' }}>Games played this session: {history.length}</p>
          {history.length > 0 && (
            <div style={{ textAlign: 'left', maxHeight: 120, overflow: 'auto', margin: '12px auto', maxWidth: 320, background: '#f5f5f5', borderRadius: 8, padding: 12 }}>
              {history.map((h, i) => (
                <div key={i} style={{ fontSize: '0.9rem', padding: '4px 0', borderBottom: i < history.length - 1 ? '1px solid #ddd' : 'none' }}>
                  Game {i + 1}: {formatTime(h.time)} {'⭐'.repeat(h.stars)}
                </div>
              ))}
            </div>
          )}
          <div className="game-controls" style={{ marginTop: 20 }}>
            <button className="btn btn-primary" onClick={handlePlayAgain} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>Play Again</button>
            <button className="btn btn-success" onClick={onFinish} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>Done</button>
          </div>
        </div>
      </div>
    );
  }

  // Playing state
  return (
    <div className="card game-card">
      <div className="game-header">
        <span className="game-title">Maze Challenge</span>
        <span className="game-stat">{formatTime(timer)}</span>
        <button className="btn btn-warning" onClick={() => { if (onResult) onResult({ gameType: 'maze', timeSeconds: timer, score: 0 }); onFinish(); }} style={{ fontSize: '0.9rem', padding: '8px 14px' }}>Exit</button>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <label style={{ fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={showVisited} onChange={e => setShowVisited(e.target.checked)} style={{ width: 18, height: 18 }} />
          Show visited path
        </label>
        <button
          className="btn btn-primary"
          style={{ fontSize: '0.9rem', padding: '6px 14px' }}
          onClick={() => setShowAnswer(!showAnswer)}
        >
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', margin: '12px 0' }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          tabIndex={0}
          style={{
            border: '3px solid #667eea',
            borderRadius: 12,
            outline: 'none',
            maxWidth: '100%',
            boxShadow: '0 4px 20px rgba(102,126,234,0.2)',
          }}
        />
      </div>

      <p className="game-hint">Use arrow keys to move. Yellow = you, Green = exit, Red = obstacles</p>
    </div>
  );
}
