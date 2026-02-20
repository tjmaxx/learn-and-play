import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import MemoryMatch from '../games/MemoryMatch';
import MathBubbles from '../games/MathBubbles';
import WordScramble from '../games/WordScramble';
import MazeGame from '../games/MazeGame';
import Game2048 from '../games/Game2048';

export default function Games({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { attemptId, subject, grade } = location.state || {};
  const [playsRemaining, setPlaysRemaining] = useState(null);
  const [activeGame, setActiveGame] = useState(null);
  const [currentPlayId, setCurrentPlayId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attemptId) { navigate('/'); return; }
    checkStatus();
  }, [attemptId]);

  async function checkStatus() {
    const { count } = await supabase
      .from('game_plays')
      .select('*', { count: 'exact', head: true })
      .eq('quiz_attempt_id', attemptId);

    const remaining = Math.max(0, 3 - (count || 0));
    setPlaysRemaining(remaining);
    setLoading(false);
  }

  const startGame = async (gameType) => {
    if (playsRemaining <= 0) return;

    // Claim a play slot by inserting a game_play row
    const { data, error } = await supabase
      .from('game_plays')
      .insert({ user_id: user.id, quiz_attempt_id: attemptId, game_type: gameType })
      .select('id')
      .single();

    if (error) { navigate('/'); return; }

    setCurrentPlayId(data.id);
    setPlaysRemaining(p => Math.max(0, p - 1));
    setActiveGame(gameType);
  };

  const handleResult = async (result) => {
    if (!currentPlayId) return;
    // Update the game_play row with time and score
    await supabase
      .from('game_plays')
      .update({ time_seconds: result.timeSeconds || 0, score: result.score || 0 })
      .eq('id', currentPlayId);
  };

  const finishGame = () => {
    setActiveGame(null);
    setCurrentPlayId(null);
    if (playsRemaining <= 0) navigate('/');
  };

  if (loading) return <div className="card text-center"><h2>Loading...</h2></div>;

  if (activeGame === 'memory')   return <MemoryMatch  onFinish={finishGame} onResult={handleResult} />;
  if (activeGame === 'bubbles')  return <MathBubbles  onFinish={finishGame} grade={user.grade} onResult={handleResult} />;
  if (activeGame === 'scramble') return <WordScramble onFinish={finishGame} grade={user.grade} onResult={handleResult} />;
  if (activeGame === 'maze')     return <MazeGame     onFinish={finishGame} onResult={handleResult} />;
  if (activeGame === '2048')     return <Game2048     onFinish={finishGame} onResult={handleResult} />;

  return (
    <div className="card">
      <h1>Game Time!</h1>
      <p className="plays-remaining">Plays remaining: {playsRemaining}</p>
      {playsRemaining > 0 ? (
        <>
          <button className="btn btn-game" onClick={() => startGame('memory')}>Memory Match</button>
          <button className="btn btn-game" onClick={() => startGame('bubbles')}>Math Bubbles</button>
          <button className="btn btn-game" onClick={() => startGame('scramble')}>Word Scramble</button>
          <button className="btn btn-game" onClick={() => startGame('maze')}>Maze Challenge</button>
          <button className="btn btn-game" onClick={() => startGame('2048')}>2048</button>
        </>
      ) : (
        <div className="text-center mt-20">
          <p>You've used all your plays! Answer more questions to play again.</p>
          <button className="btn btn-primary mt-20" onClick={() => navigate('/')}>Back to Menu</button>
        </div>
      )}
    </div>
  );
}
