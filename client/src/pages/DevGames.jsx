import React, { useState } from 'react';
import MemoryMatch from '../games/MemoryMatch';
import MathBubbles from '../games/MathBubbles';
import WordScramble from '../games/WordScramble';
import MazeGame from '../games/MazeGame';
import Game2048 from '../games/Game2048';

export default function DevGames() {
  const [activeGame, setActiveGame] = useState(null);
  const [grade, setGrade] = useState(3);
  const [results, setResults] = useState([]);

  const handleResult = (result) => {
    setResults(r => [result, ...r]);
  };

  const finishGame = () => {
    setActiveGame(null);
  };

  if (activeGame === 'memory') return <MemoryMatch onFinish={finishGame} onResult={handleResult} />;
  if (activeGame === 'bubbles') return <MathBubbles onFinish={finishGame} grade={grade} onResult={handleResult} />;
  if (activeGame === 'scramble') return <WordScramble onFinish={finishGame} grade={grade} onResult={handleResult} />;
  if (activeGame === 'maze') return <MazeGame onFinish={finishGame} onResult={handleResult} />;
  if (activeGame === '2048') return <Game2048 onFinish={finishGame} onResult={handleResult} />;

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="card">
      <h1>Dev Mode - Games</h1>
      <p style={{ textAlign: 'center', color: '#f5576c', fontWeight: 600, fontSize: '0.9rem' }}>Testing shortcut - no login required</p>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '12px 0' }}>
        <span style={{ fontWeight: 600 }}>Grade:</span>
        {[1, 2, 3, 4, 5].map(g => (
          <button
            key={g}
            className={`grade-btn ${grade === g ? 'active' : ''}`}
            style={{ width: 40, height: 40, fontSize: '1rem' }}
            onClick={() => setGrade(g)}
          >{g}</button>
        ))}
      </div>

      <button className="btn btn-game" onClick={() => setActiveGame('memory')}>Memory Match</button>
      <button className="btn btn-game" onClick={() => setActiveGame('bubbles')}>Math Bubbles</button>
      <button className="btn btn-game" onClick={() => setActiveGame('scramble')}>Word Scramble</button>
      <button className="btn btn-game" onClick={() => setActiveGame('maze')}>Maze Challenge</button>
      <button className="btn btn-game" onClick={() => setActiveGame('2048')}>2048</button>

      {results.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h3 style={{ color: '#764ba2' }}>Session Results</h3>
          {results.map((r, i) => (
            <div key={i} style={{ fontSize: '0.9rem', padding: '4px 0', borderBottom: '1px solid #eee' }}>
              {r.gameType} - Time: {formatTime(r.timeSeconds)} | Score: {r.score}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
