import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';

const router = Router();

// Register new user
router.post('/register', async (req, res) => {
  const { username, password, grade } = req.body;
  if (!username || !password || !grade) {
    return res.status(400).json({ error: 'Username, password, and grade are required' });
  }
  if (grade < 1 || grade > 5) {
    return res.status(400).json({ error: 'Grade must be between 1 and 5' });
  }
  try {
    const existing = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Username already taken' });
    }
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (username, password_hash, grade) VALUES ($1, $2, $3) RETURNING id, username, grade',
      [username, hash, grade]
    );
    const user = result.rows[0];
    req.session.userId = user.id;
    res.json({ id: user.id, username: user.username, grade: user.grade });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    req.session.userId = user.id;
    res.json({ id: user.id, username: user.username, grade: user.grade });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// Get current user
router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    return res.json(null);
  }
  try {
    const result = await pool.query('SELECT id, username, grade FROM users WHERE id = $1', [req.session.userId]);
    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
