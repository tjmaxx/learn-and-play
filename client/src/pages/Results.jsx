import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function Results({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { score, passed, attemptId, results, subject, grade } = location.state || {};

  if (score === undefined) {
    navigate('/');
    return null;
  }

  return (
    <div className="card">
      <h1>{passed ? 'Great Job!' : 'Keep Trying!'}</h1>
      <div className={`score-display ${passed ? 'passed' : 'failed'}`}>
        {score} / 10
      </div>
      <p className="text-center">
        {passed
          ? 'You passed! You can now play some fun games!'
          : 'You need 8 or more to pass. Try again!'}
      </p>

      {/* Show incorrect answers with explanations */}
      {results && results.filter(r => !r.correct).length > 0 && (
        <div className="mt-20">
          <h2>Let's review:</h2>
          {results.filter(r => !r.correct).map((r, i) => (
            <div key={i} className="explanation-box">
              <p><strong>Correct answer:</strong> {r.correctAnswer}</p>
              <p>{r.explanation}</p>
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-20">
        {passed ? (
          <button className="btn btn-success" onClick={() => navigate('/games', { state: { attemptId, subject, grade } })}>
            Play Games!
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
