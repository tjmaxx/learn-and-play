import { Router } from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware.js';

const router = Router();

// Get 10 random questions for a subject and grade
router.get('/questions', requireAuth, async (req, res) => {
  const { subject, grade } = req.query;
  if (!subject || !grade) {
    return res.status(400).json({ error: 'subject and grade are required' });
  }
  try {
    const result = await pool.query(
      `SELECT id, question_text, options, correct_answer, explanation
       FROM questions
       WHERE subject = $1 AND grade = $2
       ORDER BY RANDOM()
       LIMIT 10`,
      [subject, parseInt(grade)]
    );
    const questions = result.rows.map(q => ({
      id: q.id,
      question_text: q.question_text,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
    }));
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit quiz answers and get results
router.post('/submit', requireAuth, async (req, res) => {
  const { subject, grade, answers } = req.body;
  // answers: [{ questionId, answer }]
  if (!subject || !grade || !answers || answers.length !== 10) {
    return res.status(400).json({ error: 'Must submit exactly 10 answers' });
  }
  try {
    const ids = answers.map(a => a.questionId);
    const result = await pool.query(
      'SELECT id, correct_answer, explanation FROM questions WHERE id = ANY($1)',
      [ids]
    );
    const questionMap = {};
    result.rows.forEach(q => { questionMap[q.id] = q; });

    let score = 0;
    const results = answers.map(a => {
      const q = questionMap[a.questionId];
      const correct = q && q.correct_answer === a.answer;
      if (correct) score++;
      return {
        questionId: a.questionId,
        correct,
        correctAnswer: q ? q.correct_answer : null,
        explanation: q ? q.explanation : null,
      };
    });

    const passed = score >= 8;
    const attempt = await pool.query(
      `INSERT INTO quiz_attempts (user_id, subject, grade, score, passed)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [req.session.userId, subject, parseInt(grade), score, passed]
    );

    res.json({
      score,
      passed,
      attemptId: attempt.rows[0].id,
      results,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
