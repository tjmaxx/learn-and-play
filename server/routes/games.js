import { Router } from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware.js';

const router = Router();

// Check game eligibility: must have passed latest quiz, < 3 plays on that attempt
router.get('/status', requireAuth, async (req, res) => {
  const { subject, grade } = req.query;
  if (!subject || !grade) {
    return res.status(400).json({ error: 'subject and grade are required' });
  }
  try {
    // Get the latest passing attempt for this user/subject/grade
    const attempt = await pool.query(
      `SELECT id FROM quiz_attempts
       WHERE user_id = $1 AND subject = $2 AND grade = $3 AND passed = true
       ORDER BY created_at DESC LIMIT 1`,
      [req.session.userId, subject, parseInt(grade)]
    );

    if (attempt.rows.length === 0) {
      return res.json({ eligible: false, playsRemaining: 0, reason: 'No passing quiz' });
    }

    const attemptId = attempt.rows[0].id;
    const plays = await pool.query(
      'SELECT COUNT(*) as count FROM game_plays WHERE quiz_attempt_id = $1',
      [attemptId]
    );

    const playCount = parseInt(plays.rows[0].count);
    const playsRemaining = Math.max(0, 3 - playCount);

    res.json({
      eligible: playsRemaining > 0,
      playsRemaining,
      attemptId,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Record a game play
router.post('/record', requireAuth, async (req, res) => {
  const { attemptId, gameType } = req.body;
  if (!attemptId || !gameType) {
    return res.status(400).json({ error: 'attemptId and gameType are required' });
  }
  try {
    // Verify this attempt belongs to the user and is passed
    const attempt = await pool.query(
      'SELECT id FROM quiz_attempts WHERE id = $1 AND user_id = $2 AND passed = true',
      [attemptId, req.session.userId]
    );
    if (attempt.rows.length === 0) {
      return res.status(403).json({ error: 'Invalid attempt' });
    }

    // Check play count
    const plays = await pool.query(
      'SELECT COUNT(*) as count FROM game_plays WHERE quiz_attempt_id = $1',
      [attemptId]
    );
    if (parseInt(plays.rows[0].count) >= 3) {
      return res.status(403).json({ error: 'No plays remaining' });
    }

    await pool.query(
      'INSERT INTO game_plays (user_id, quiz_attempt_id, game_type) VALUES ($1, $2, $3)',
      [req.session.userId, attemptId, gameType]
    );

    const newCount = parseInt(plays.rows[0].count) + 1;
    res.json({ playsRemaining: 3 - newCount });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Save game result (time + score) after finishing
router.post('/result', requireAuth, async (req, res) => {
  const { gameType, timeSeconds, score } = req.body;
  if (!gameType) {
    return res.status(400).json({ error: 'gameType is required' });
  }
  try {
    // Update the most recent play for this user/game that has no time recorded
    const result = await pool.query(
      `UPDATE game_plays SET time_seconds = $1, score = $2
       WHERE id = (
         SELECT id FROM game_plays
         WHERE user_id = $3 AND game_type = $4
         ORDER BY created_at DESC LIMIT 1
       ) RETURNING id`,
      [timeSeconds || 0, score || 0, req.session.userId, gameType]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile with game history and stats
router.get('/profile', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId;

    // Quiz history
    const quizzes = await pool.query(
      `SELECT subject, grade, score, passed, created_at
       FROM quiz_attempts WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );

    // Game history
    const games = await pool.query(
      `SELECT game_type, time_seconds, score, created_at
       FROM game_plays WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );

    // Game stats (count + best per game)
    const stats = await pool.query(
      `SELECT game_type,
              COUNT(*) as total_plays,
              MIN(NULLIF(time_seconds, 0)) as best_time,
              MAX(score) as best_score
       FROM game_plays WHERE user_id = $1
       GROUP BY game_type`,
      [userId]
    );

    res.json({
      quizHistory: quizzes.rows,
      gameHistory: games.rows,
      gameStats: stats.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Dev shortcut: record game without quiz attempt
router.post('/dev-record', async (req, res) => {
  const { gameType, timeSeconds, score } = req.body;
  if (!gameType) {
    return res.status(400).json({ error: 'gameType is required' });
  }
  try {
    await pool.query(
      'INSERT INTO game_plays (user_id, game_type, time_seconds, score) VALUES ($1, $2, $3, $4)',
      [1, gameType, timeSeconds || 0, score || 0]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
