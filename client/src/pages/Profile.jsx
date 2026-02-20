import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

const GAME_NAMES = {
  memory: 'Memory Match',
  bubbles: 'Math Bubbles',
  scramble: 'Word Scramble',
  maze: 'Maze Challenge',
  '2048': '2048',
};

export default function Profile({ user }) {
  const navigate = useNavigate();
  const [quizHistory, setQuizHistory] = useState([]);
  const [gameHistory, setGameHistory] = useState([]);
  const [gameStats, setGameStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('stats');

  useEffect(() => {
    const load = async () => {
      const [qRes, gRes] = await Promise.all([
        supabase.from('quiz_attempts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('game_plays').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      ]);

      const quizzes = qRes.data || [];
      const games = gRes.data || [];

      const statsMap = {};
      for (const g of games) {
        if (!g.game_type) continue;
        if (!statsMap[g.game_type]) {
          statsMap[g.game_type] = { game_type: g.game_type, total_plays: 0, best_time: null, best_score: null };
        }
        const s = statsMap[g.game_type];
        s.total_plays++;
        if (g.time_seconds != null && (s.best_time === null || g.time_seconds < s.best_time)) s.best_time = g.time_seconds;
        if (g.score != null && (s.best_score === null || g.score > s.best_score)) s.best_score = g.score;
      }

      setQuizHistory(quizzes);
      setGameHistory(games);
      setGameStats(Object.values(statsMap));
      setLoading(false);
    };
    load();
  }, [user.id]);

  const formatTime = (s) => {
    if (s == null) return '-';
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  const formatDate = (d) => {
    const dt = new Date(d);
    return dt.toLocaleDateString() + ' ' + dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <div className="card text-center"><h2>Loading...</h2></div>;
  }

  return (
    <div className="card" style={{ padding: '24px 4vw' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Profile: {user.username}</h2>
        <button className="btn btn-primary" onClick={() => navigate('/')} style={{ fontSize: '0.9rem', padding: '8px 16px' }}>Back</button>
      </div>
      <p style={{ color: '#667eea', fontWeight: 600, marginBottom: 16 }}>Grade {user.grade}</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['stats', 'quizzes', 'games'].map(t => (
          <button
            key={t}
            className="btn"
            style={{
              fontSize: '0.9rem', padding: '8px 16px',
              background: tab === t ? '#667eea' : '#e0e0e0',
              color: tab === t ? '#fff' : '#333',
              borderRadius: 8,
            }}
            onClick={() => setTab(t)}
          >
            {t === 'stats' ? 'Game Stats' : t === 'quizzes' ? 'Quiz History' : 'Game History'}
          </button>
        ))}
      </div>

      {tab === 'stats' && (
        <div>
          <h3 style={{ color: '#764ba2', marginBottom: 12 }}>Game Statistics</h3>
          {gameStats.length === 0 ? (
            <p style={{ color: '#888' }}>No games played yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #667eea' }}>
                    <th style={{ textAlign: 'left', padding: 8 }}>Game</th>
                    <th style={{ textAlign: 'center', padding: 8 }}>Plays</th>
                    <th style={{ textAlign: 'center', padding: 8 }}>Best Time</th>
                    <th style={{ textAlign: 'center', padding: 8 }}>Best Score</th>
                  </tr>
                </thead>
                <tbody>
                  {gameStats.map(stat => (
                    <tr key={stat.game_type} style={{ borderBottom: '1px solid #e0e0e0' }}>
                      <td style={{ padding: 8, fontWeight: 600 }}>{GAME_NAMES[stat.game_type] || stat.game_type}</td>
                      <td style={{ padding: 8, textAlign: 'center' }}>{stat.total_plays}</td>
                      <td style={{ padding: 8, textAlign: 'center' }}>{formatTime(stat.best_time)}</td>
                      <td style={{ padding: 8, textAlign: 'center' }}>{stat.best_score ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'quizzes' && (
        <div>
          <h3 style={{ color: '#764ba2', marginBottom: 12 }}>Quiz History</h3>
          {quizHistory.length === 0 ? (
            <p style={{ color: '#888' }}>No quizzes taken yet.</p>
          ) : (
            <div style={{ maxHeight: 400, overflow: 'auto' }}>
              {quizHistory.map((q, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600 }}>{q.subject === 'math' ? 'Math' : 'Reading'} G{q.grade}</span>
                  <span style={{ color: q.passed ? '#56ab2f' : '#f5576c', fontWeight: 600 }}>{q.score}/10 {q.passed ? 'PASS' : 'FAIL'}</span>
                  <span style={{ color: '#888', fontSize: '0.8rem' }}>{formatDate(q.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'games' && (
        <div>
          <h3 style={{ color: '#764ba2', marginBottom: 12 }}>Game History</h3>
          {gameHistory.length === 0 ? (
            <p style={{ color: '#888' }}>No games played yet.</p>
          ) : (
            <div style={{ maxHeight: 400, overflow: 'auto' }}>
              {gameHistory.map((g, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee', fontSize: '0.9rem' }}>
                  <span style={{ fontWeight: 600 }}>{GAME_NAMES[g.game_type] || g.game_type}</span>
                  <span>Time: {formatTime(g.time_seconds)} | Score: {g.score ?? '-'}</span>
                  <span style={{ color: '#888', fontSize: '0.8rem' }}>{formatDate(g.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
