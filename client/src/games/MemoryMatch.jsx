import React, { useState, useEffect, useRef } from 'react';

const SYMBOLS = ['1+1', '2+2', '3+3', '4+4', '5+5', '6+6', '7+7', '8+8'];
const CARD_SIZE = 80;
const GAP = 10;
const GRID_COLS = 4;
const GRID_ROWS = 4;

function generateCards() {
  const pairs = SYMBOLS.slice(0, 8);
  const cards = [];
  pairs.forEach((symbol, idx) => {
    cards.push({ id: idx * 2, symbol, matched: false });
    cards.push({ id: idx * 2 + 1, symbol, matched: false });
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export default function MemoryMatch({ onFinish, onResult }) {
  const [cards, setCards] = useState(generateCards);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  useEffect(() => {
    if (flipped.length === 2) {
      const [a, b] = flipped;
      const t = setTimeout(() => {
        if (cards[a].symbol === cards[b].symbol) {
          const updated = cards.map((c, i) =>
            i === a || i === b ? { ...c, matched: true } : c
          );
          setCards(updated);
          if (updated.every(c => c.matched)) {
            setDone(true);
            clearInterval(timerRef.current);
            if (onResult) onResult({ gameType: 'memory', timeSeconds: timer, score: moves });
          }
        }
        setFlipped([]);
      }, 800);
      return () => clearTimeout(t);
    }
  }, [flipped, cards, timer, moves, onResult]);

  const handleClick = (idx) => {
    if (flipped.length >= 2 || flipped.includes(idx) || cards[idx].matched) return;
    setFlipped([...flipped, idx]);
    setMoves(m => m + 1);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const gridWidth = GRID_COLS * CARD_SIZE + (GRID_COLS - 1) * GAP;
  const gridHeight = GRID_ROWS * CARD_SIZE + (GRID_ROWS - 1) * GAP;

  return (
    <div className="card game-card">
      <div className="game-header">
        <span className="game-title">Memory Match</span>
        <span className="game-stat">Moves: {moves}</span>
        <span className="game-stat">{formatTime(timer)}</span>
        <button className="btn btn-warning" onClick={() => { clearInterval(timerRef.current); if (onResult) onResult({ gameType: 'memory', timeSeconds: timer, score: moves }); onFinish(); }} style={{ fontSize: '0.9rem', padding: '8px 14px' }}>Exit</button>
      </div>

      {done ? (
        <div className="game-complete">
          <h2 style={{ color: '#2ecc71', fontSize: '2rem' }}>You did it!</h2>
          <p style={{ fontSize: '1.2rem' }}>Completed in {moves} moves, {formatTime(timer)}</p>
          <button className="btn btn-primary" onClick={onFinish} style={{ fontSize: '1.1rem', padding: '12px 24px', marginTop: 16 }}>Done</button>
        </div>
      ) : (
        <>
          <p className="game-instruction">Find all matching pairs!</p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_COLS}, ${CARD_SIZE}px)`,
              gap: GAP,
              width: gridWidth,
              height: gridHeight,
              margin: '0 auto',
            }}
          >
            {cards.map((card, idx) => {
              const isRevealed = flipped.includes(idx) || card.matched;
              return (
                <div
                  key={card.id}
                  onClick={() => handleClick(idx)}
                  style={{
                    width: CARD_SIZE,
                    height: CARD_SIZE,
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.4rem',
                    fontWeight: 700,
                    cursor: card.matched ? 'default' : 'pointer',
                    transition: 'transform 0.2s, background 0.3s',
                    transform: isRevealed ? 'rotateY(0deg)' : 'rotateY(0deg)',
                    background: card.matched
                      ? 'linear-gradient(135deg, #56ab2f, #a8e063)'
                      : isRevealed
                      ? '#fff'
                      : 'linear-gradient(135deg, #667eea, #764ba2)',
                    color: card.matched ? '#fff' : isRevealed ? '#333' : '#fff',
                    border: '3px solid',
                    borderColor: card.matched ? '#56ab2f' : isRevealed ? '#667eea' : 'transparent',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  }}
                >
                  {isRevealed ? card.symbol : '?'}
                </div>
              );
            })}
          </div>
        </>
      )}

      <p className="game-hint">Click cards to flip them</p>
    </div>
  );
}
