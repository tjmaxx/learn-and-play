import React, { useState, useEffect, useRef } from 'react';

const BUBBLE_SIZE = 75;
const AREA_WIDTH = 450;
const AREA_HEIGHT = 350;

function generateProblem(grade) {
  let a, b, op, answer, question;
  switch (grade) {
    case 1:
      a = Math.floor(Math.random() * 10) + 1;
      b = Math.floor(Math.random() * 10) + 1;
      op = Math.random() < 0.5 ? '+' : '-';
      if (op === '-') { if (a < b) [a, b] = [b, a]; }
      answer = op === '+' ? a + b : a - b;
      question = `${a} ${op} ${b}`;
      break;
    case 2:
      a = Math.floor(Math.random() * 50) + 10;
      b = Math.floor(Math.random() * 30) + 5;
      op = Math.random() < 0.5 ? '+' : '-';
      if (op === '-') { if (a < b) [a, b] = [b, a]; }
      answer = op === '+' ? a + b : a - b;
      question = `${a} ${op} ${b}`;
      break;
    case 3:
      if (Math.random() < 0.5) {
        a = Math.floor(Math.random() * 12) + 2;
        b = Math.floor(Math.random() * 12) + 2;
        op = '×';
        answer = a * b;
      } else {
        b = Math.floor(Math.random() * 10) + 2;
        answer = Math.floor(Math.random() * 12) + 2;
        a = b * answer;
        op = '÷';
      }
      question = `${a} ${op} ${b}`;
      break;
    case 4:
      if (Math.random() < 0.4) {
        a = Math.floor(Math.random() * 12) + 3;
        b = Math.floor(Math.random() * 12) + 3;
        answer = a * b;
        question = `${a} × ${b}`;
      } else {
        a = Math.floor(Math.random() * 100) + 20;
        b = Math.floor(Math.random() * 50) + 10;
        op = Math.random() < 0.5 ? '+' : '-';
        if (op === '-') { if (a < b) [a, b] = [b, a]; }
        answer = op === '+' ? a + b : a - b;
        question = `${a} ${op} ${b}`;
      }
      break;
    case 5:
    default:
      const type = Math.random();
      if (type < 0.33) {
        a = Math.floor(Math.random() * 15) + 5;
        b = Math.floor(Math.random() * 15) + 5;
        answer = a * b;
        question = `${a} × ${b}`;
      } else if (type < 0.66) {
        b = Math.floor(Math.random() * 12) + 2;
        answer = Math.floor(Math.random() * 20) + 2;
        a = b * answer;
        question = `${a} ÷ ${b}`;
      } else {
        a = Math.floor(Math.random() * 50) + 25;
        b = Math.floor(Math.random() * 30) + 10;
        const c = Math.floor(Math.random() * 20) + 5;
        answer = a + b - c;
        question = `${a} + ${b} - ${c}`;
      }
      break;
  }
  return { question, answer };
}

function generateBubbles(correctAnswer) {
  const bubbles = [{ value: correctAnswer, correct: true }];
  const used = new Set([correctAnswer]);
  let attempts = 0;
  while (bubbles.length < 6 && attempts < 200) {
    attempts++;
    const offset = Math.floor(Math.random() * 20) - 8;
    const val = correctAnswer + (offset === 0 ? (Math.random() < 0.5 ? 1 : -1) : offset);
    if (val >= 0 && !used.has(val)) {
      bubbles.push({ value: val, correct: false });
      used.add(val);
    }
  }

  const placed = [];
  for (const b of bubbles) {
    let x, y, valid;
    let tries = 0;
    do {
      x = BUBBLE_SIZE / 2 + Math.random() * (AREA_WIDTH - BUBBLE_SIZE);
      y = BUBBLE_SIZE / 2 + Math.random() * (AREA_HEIGHT - BUBBLE_SIZE);
      valid = placed.every(p => {
        const dx = p.x - x;
        const dy = p.y - y;
        return Math.sqrt(dx * dx + dy * dy) > BUBBLE_SIZE + 8;
      });
      tries++;
    } while (!valid && tries < 100);
    placed.push({ ...b, x, y, id: placed.length, color: `hsl(${Math.random() * 360}, 70%, 70%)` });
  }
  return placed;
}

export default function MathBubbles({ onFinish, grade, onResult }) {
  const [problem, setProblem] = useState(() => generateProblem(grade || 3));
  const [bubbles, setBubbles] = useState(() => generateBubbles(problem.answer));
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [feedback, setFeedback] = useState(null);
  const [timer, setTimer] = useState(0);
  const [popped, setPopped] = useState(null);
  const timerRef = useRef(null);
  const totalRounds = 10;

  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const nextRound = () => {
    if (round >= totalRounds) return;
    const newProblem = generateProblem(grade || 3);
    setProblem(newProblem);
    setBubbles(generateBubbles(newProblem.answer));
    setRound(r => r + 1);
    setFeedback(null);
    setPopped(null);
  };

  const handlePop = (bubble) => {
    if (feedback) return;
    setPopped(bubble.id);
    let newScore = score;
    if (bubble.correct) {
      newScore = score + 1;
      setScore(newScore);
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
    setTimeout(() => {
      if (round >= totalRounds) {
        clearInterval(timerRef.current);
        setFeedback('done');
        if (onResult) onResult({ gameType: 'bubbles', timeSeconds: timer, score: newScore });
      } else {
        nextRound();
      }
    }, 700);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (feedback === 'done' || round > totalRounds) {
    return (
      <div className="card game-card">
        <div className="game-complete">
          <h2 style={{ color: '#667eea', fontSize: '2rem' }}>Math Bubbles Complete!</h2>
          <p style={{ fontSize: '1.3rem', margin: '16px 0' }}>Score: {score} / {totalRounds}</p>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>Time: {formatTime(timer)}</p>
          <button className="btn btn-primary" onClick={onFinish} style={{ fontSize: '1.1rem', padding: '12px 24px', marginTop: 20 }}>Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card game-card">
      <div className="game-header">
        <span className="game-title">Math Bubbles</span>
        <span className="game-stat">Score: {score}/{totalRounds}</span>
        <span className="game-stat">Round {round}</span>
        <span className="game-stat">{formatTime(timer)}</span>
        <button className="btn btn-warning" onClick={() => { clearInterval(timerRef.current); if (onResult) onResult({ gameType: 'bubbles', timeSeconds: timer, score }); onFinish(); }} style={{ fontSize: '0.9rem', padding: '8px 14px' }}>Exit</button>
      </div>

      <div style={{ textAlign: 'center', fontSize: '1.5rem', fontWeight: 600, margin: '8px 0', color: '#333' }}>
        <strong>{problem.question}</strong> = ?
      </div>

      <div
        style={{
          position: 'relative',
          width: AREA_WIDTH,
          height: AREA_HEIGHT,
          background: 'linear-gradient(180deg, #e0f7fa 0%, #b2ebf2 100%)',
          borderRadius: 16,
          margin: '0 auto',
          boxShadow: 'inset 0 4px 12px rgba(0,0,0,0.1)',
          overflow: 'hidden',
        }}
      >
        {bubbles.map(b => (
          <div
            key={b.id}
            onClick={() => handlePop(b)}
            style={{
              position: 'absolute',
              left: b.x - BUBBLE_SIZE / 2,
              top: b.y - BUBBLE_SIZE / 2,
              width: BUBBLE_SIZE,
              height: BUBBLE_SIZE,
              borderRadius: '50%',
              background: `radial-gradient(circle at 30% 30%, ${b.color}, ${b.color}dd)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              color: '#333',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2), inset 0 -5px 15px rgba(255,255,255,0.3)',
              transform: popped === b.id ? 'scale(0)' : 'scale(1)',
              transition: 'transform 0.15s ease-out',
              border: '2px solid rgba(255,255,255,0.5)',
            }}
          >
            {b.value}
          </div>
        ))}
      </div>

      <div style={{ height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {feedback === 'correct' && <span style={{ color: '#56ab2f', fontWeight: 700, fontSize: '1.2rem' }}>Correct!</span>}
        {feedback === 'wrong' && <span style={{ color: '#f5576c', fontWeight: 700, fontSize: '1.2rem' }}>Answer was {problem.answer}</span>}
      </div>

      <p className="game-hint">Pop the bubble with the correct answer!</p>
    </div>
  );
}
