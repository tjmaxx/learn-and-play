import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

export default function Quiz({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { subject, grade } = location.state || {};

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!subject || !grade) { navigate('/'); return; }
    loadQuestions();
  }, [subject, grade]);

  async function loadQuestions() {
    const { data, error } = await supabase
      .from('questions')
      .select('id, question_text, options, correct_answer, explanation')
      .eq('subject', subject)
      .eq('grade', grade)
      .limit(100);

    if (error || !data || data.length === 0) { navigate('/'); return; }

    // Shuffle and pick 10
    const shuffled = [...data].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuestions(shuffled);
    setLoading(false);
  }

  const handleSelect = (option) => {
    if (!submitted) setSelected(option);
  };

  const handleSubmit = async () => {
    if (selected === null || submitting) return;
    const q = questions[current];
    const isCorrect = selected === q.correct_answer;
    const newAnswers = [...answers, { questionId: q.id, answer: selected, correct: isCorrect }];
    setAnswers(newAnswers);
    setSubmitted(true);

    if (isCorrect) {
      if (newAnswers.length === 10) {
        await finishQuiz(newAnswers);
      } else {
        setTimeout(() => {
          setCurrent(current + 1);
          setSelected(null);
          setSubmitted(false);
          setFeedback(null);
        }, 400);
      }
    } else {
      setFeedback({ correctAnswer: q.correct_answer, explanation: q.explanation });
    }
  };

  const handleNext = async () => {
    if (answers.length === 10) {
      await finishQuiz(answers);
    } else {
      setCurrent(current + 1);
      setSelected(null);
      setSubmitted(false);
      setFeedback(null);
    }
  };

  async function finishQuiz(finalAnswers) {
    setSubmitting(true);
    const score = finalAnswers.filter(a => a.correct).length;
    const passed = score >= 8;

    try {
      const { data: attempt, error } = await supabase
        .from('quiz_attempts')
        .insert({ user_id: user.id, subject, grade, score, passed })
        .select('id')
        .single();

      if (error) throw error;

      const results = finalAnswers.map((a, i) => ({
        correct: a.correct,
        correctAnswer: questions[i].correct_answer,
        explanation: questions[i].explanation,
      }));

      navigate('/results', { state: { score, passed, attemptId: attempt.id, results, subject, grade } });
    } catch {
      const score2 = finalAnswers.filter(a => a.correct).length;
      navigate('/results', { state: { score: score2, passed: score2 >= 8, attemptId: null, results: [], subject, grade } });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="card text-center"><h2>Loading questions...</h2></div>;
  if (questions.length === 0) return <div className="card text-center"><h2>No questions available</h2></div>;

  const q = questions[current];
  const isLast = answers.length === 9;

  return (
    <div className="card">
      <h2>{subject === 'math' ? 'Math' : 'Reading'} Quiz - Grade {grade}</h2>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${((current + 1) / 10) * 100}%` }} />
      </div>
      <p className="text-center mb-10">Question {current + 1} of 10</p>
      <p className="question-text">{q.question_text}</p>
      <div className="mt-10">
        {q.options.map((option, i) => {
          let cls = 'option-btn';
          if (submitted && feedback) {
            if (option === q.correct_answer) cls += ' correct';
            else if (option === selected) cls += ' incorrect';
          } else if (selected === option) {
            cls += ' selected';
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(option)}>
              {option}
            </button>
          );
        })}
      </div>
      {feedback && (
        <div className="explanation-box">
          <p><strong>Correct answer:</strong> {feedback.correctAnswer}</p>
          <p>{feedback.explanation}</p>
        </div>
      )}
      <div className="text-center mt-20">
        {!submitted ? (
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!selected || submitting}>
            Submit Answer
          </button>
        ) : feedback ? (
          <button className="btn btn-success" onClick={handleNext} disabled={submitting}>
            {submitting ? 'Saving...' : isLast ? 'See Results' : 'Next Question'}
          </button>
        ) : (
          <p style={{ color: '#56ab2f', fontWeight: 700 }}>Correct!</p>
        )}
      </div>
    </div>
  );
}
