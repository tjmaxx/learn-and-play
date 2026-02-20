import React, { useState, useEffect, useRef } from 'react';

const WORDS_BY_GRADE = {
  1: ['cat', 'dog', 'sun', 'hat', 'run', 'big', 'red', 'top', 'fun', 'map'],
  2: ['happy', 'green', 'water', 'light', 'plant', 'cloud', 'bread', 'sleep', 'smile', 'brave'],
  3: ['planet', 'forest', 'animal', 'garden', 'bridge', 'winter', 'silver', 'castle', 'dragon', 'wonder'],
  4: ['mountain', 'discover', 'treasure', 'adventure', 'midnight', 'champion', 'elephant', 'festival', 'grateful', 'envelope'],
  5: ['beautiful', 'dangerous', 'education', 'important', 'community', 'invention', 'knowledge', 'celebrate', 'architect', 'transform'],
};

function scrambleWord(word) {
  const letters = word.split('');
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join('') === word) {
    [letters[0], letters[letters.length - 1]] = [letters[letters.length - 1], letters[0]];
  }
  return letters;
}

export default function WordScramble({ onFinish, grade, onResult }) {
  const words = WORDS_BY_GRADE[grade] || WORDS_BY_GRADE[3];
  const [wordIdx, setWordIdx] = useState(0);
  const [scrambled, setScrambled] = useState(() => scrambleWord(words[0]));
  const [guess, setGuess] = useState([]);
  const [used, setUsed] = useState([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [timer, setTimer] = useState(0);
  const timerRef = useRef(null);
  const totalWords = Math.min(words.length, 8);

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const handleLetterClick = (idx) => {
    if (used.includes(idx) || feedback) return;
    setGuess([...guess, scrambled[idx]]);
    setUsed([...used, idx]);
  };

  const handleUndo = () => {
    if (guess.length === 0 || feedback) return;
    const newGuess = [...guess];
    newGuess.pop();
    const newUsed = [...used];
    newUsed.pop();
    setGuess(newGuess);
    setUsed(newUsed);
  };

  const handleCheck = () => {
    const attempt = guess.join('');
    let newScore = score;
    if (attempt === words[wordIdx]) {
      newScore = score + 1;
      setScore(newScore);
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
    setTimeout(() => {
      if (wordIdx + 1 >= totalWords) {
        clearInterval(timerRef.current);
        setFeedback('done');
        if (onResult) onResult({ gameType: 'scramble', timeSeconds: timer, score: newScore });
      } else {
        const nextIdx = wordIdx + 1;
        setWordIdx(nextIdx);
        setScrambled(scrambleWord(words[nextIdx]));
        setGuess([]);
        setUsed([]);
        setFeedback(null);
      }
    }, 1200);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (feedback === 'done') {
    return (
      <div className="card game-card">
        <div className="game-complete">
          <h2 style={{ color: '#667eea', fontSize: '2rem' }}>Word Scramble Complete!</h2>
          <p style={{ fontSize: '1.3rem', margin: '16px 0' }}>Score: {score} / {totalWords}</p>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>Time: {formatTime(timer)}</p>
          <button className="btn btn-primary" onClick={onFinish} style={{ fontSize: '1.1rem', padding: '12px 24px', marginTop: 20 }}>Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card game-card">
      <div className="game-header">
        <span className="game-title">Word Scramble</span>
        <span className="game-stat">Score: {score}/{totalWords}</span>
        <span className="game-stat">Word {wordIdx + 1}</span>
        <span className="game-stat">{formatTime(timer)}</span>
        <button className="btn btn-warning" onClick={() => { clearInterval(timerRef.current); if (onResult) onResult({ gameType: 'scramble', timeSeconds: timer, score }); onFinish(); }} style={{ fontSize: '0.9rem', padding: '8px 14px' }}>Exit</button>
      </div>

      <p className="game-instruction">Unscramble the letters to form a word!</p>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', margin: '16px 0' }}>
        {words[wordIdx].split('').map((_, i) => (
          <div
            key={i}
            style={{
              width: 55,
              height: 55,
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              fontWeight: 700,
              background: guess[i] ? '#e8f5e9' : '#f5f5f5',
              border: `3px ${guess[i] ? 'solid #56ab2f' : 'dashed #ccc'}`,
              color: '#333',
              transition: 'all 0.15s ease',
            }}
          >
            {guess[i] ? guess[i].toUpperCase() : ''}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', margin: '16px 0' }}>
        {scrambled.map((letter, idx) => (
          <div
            key={idx}
            onClick={() => handleLetterClick(idx)}
            style={{
              width: 55,
              height: 55,
              borderRadius: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.6rem',
              fontWeight: 700,
              cursor: used.includes(idx) ? 'default' : 'pointer',
              background: used.includes(idx) ? '#e0e0e0' : 'linear-gradient(135deg, #667eea, #764ba2)',
              color: used.includes(idx) ? '#999' : '#fff',
              opacity: used.includes(idx) ? 0.5 : 1,
              transition: 'all 0.15s ease',
              boxShadow: used.includes(idx) ? 'none' : '0 4px 12px rgba(102,126,234,0.3)',
              transform: used.includes(idx) ? 'scale(0.95)' : 'scale(1)',
            }}
          >
            {letter.toUpperCase()}
          </div>
        ))}
      </div>

      <div className="game-controls">
        <button className="btn btn-warning" onClick={handleUndo} style={{ fontSize: '1rem', padding: '10px 20px' }}>
          Undo
        </button>
        {guess.length === words[wordIdx].length && !feedback && (
          <button className="btn btn-primary" onClick={handleCheck} style={{ fontSize: '1rem', padding: '10px 20px' }}>
            Check
          </button>
        )}
      </div>

      <div style={{ height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {feedback === 'correct' && <span style={{ color: '#56ab2f', fontWeight: 700, fontSize: '1.3rem' }}>Correct!</span>}
        {feedback === 'wrong' && <span style={{ color: '#f5576c', fontWeight: 700, fontSize: '1.3rem' }}>The word was: {words[wordIdx]}</span>}
      </div>

      <p className="game-hint">Click letters to spell the word, then check your answer!</p>
    </div>
  );
}
