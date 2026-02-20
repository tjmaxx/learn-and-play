import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home({ user }) {
  const [selectedGrade, setSelectedGrade] = useState(user.grade);
  const navigate = useNavigate();

  const startQuiz = (subject) => {
    navigate('/quiz', { state: { subject, grade: selectedGrade } });
  };

  return (
    <div className="card">
      <h1>Welcome, {user.username}!</h1>
      <h2>Choose your grade level</h2>
      <div className="grade-selector">
        {[1, 2, 3, 4, 5].map(g => (
          <button
            key={g}
            className={`grade-btn ${selectedGrade === g ? 'active' : ''}`}
            onClick={() => setSelectedGrade(g)}
          >
            {g}
          </button>
        ))}
      </div>
      <h2 className="mt-20">Pick a subject</h2>
      <button className="btn btn-primary btn-subject" onClick={() => startQuiz('math')}>
        Math
      </button>
      <button className="btn btn-success btn-subject" onClick={() => startQuiz('reading')}>
        Reading
      </button>
      <button
        className="btn btn-subject"
        onClick={() => navigate('/drawing')}
        style={{ background: 'linear-gradient(135deg, #f093fb, #f5576c)', color: 'white' }}
      >
        Drawing
      </button>
      <button
        className="btn btn-subject"
        onClick={() => navigate('/flashcards')}
        style={{ background: 'linear-gradient(135deg, #f5a623, #f093fb)', color: 'white' }}
      >
        Flash Cards
      </button>
    </div>
  );
}
