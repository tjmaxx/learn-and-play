import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

// Parse CSV text into array of objects
// The CSV has 7 columns: Word/Phrase, Grade Level, Difficulty, Part of Speech, Definition, Example Sentence 1, Example Sentence 2
// Some fields may contain commas (like "1,000,000" in definitions)
function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());

  return lines.slice(1).map(line => {
    const parts = line.split(',');

    // First 4 columns are simple (no commas)
    const word = parts[0]?.trim() || '';
    const grade = parts[1]?.trim() || '';
    const difficulty = parts[2]?.trim() || '';
    const partOfSpeech = parts[3]?.trim() || '';

    // The rest needs to be split into 3 parts: Definition, Example1, Example2
    // Example sentences typically start with capital letter after a period
    const remaining = parts.slice(4).join(',');

    // Split by period followed by capital letter pattern to find sentence boundaries
    // But we need a simpler approach: count fields from the end
    // Last field = Example 2, second-to-last = Example 1, rest = Definition

    let definition = '';
    let example1 = '';
    let example2 = '';

    if (parts.length === 7) {
      // Normal case: exactly 7 fields
      definition = parts[4]?.trim() || '';
      example1 = parts[5]?.trim() || '';
      example2 = parts[6]?.trim() || '';
    } else if (parts.length > 7) {
      // Extra commas in some fields - assume examples are single sentences
      // Work backwards: last part is example2, second-to-last is example1
      example2 = parts[parts.length - 1]?.trim() || '';
      example1 = parts[parts.length - 2]?.trim() || '';
      definition = parts.slice(4, parts.length - 2).join(',').trim();
    } else {
      // Less than 7 fields - just use what we have
      definition = parts[4]?.trim() || '';
      example1 = parts[5]?.trim() || '';
      example2 = '';
    }

    return {
      'Word/Phrase': word,
      'Grade Level': grade,
      'Difficulty': difficulty,
      'Part of Speech': partOfSpeech,
      'Definition': definition,
      'Example Sentence 1': example1,
      'Example Sentence 2': example2
    };
  }).filter(item => item['Word/Phrase']); // Filter out empty rows
}

// Shuffle array
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const CARDS_PER_PAGE = 10;
const STATUS_COLORS = {
  know: '#56ab2f',
  learning: '#f5a623',
  unknown: '#f5576c'
};

export default function FlashCards({ user }) {
  const navigate = useNavigate();
  const [vocabulary, setVocabulary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState(user.grade <= 2 ? 1 : 5);
  const [cardStatus, setCardStatus] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [flippedCards, setFlippedCards] = useState({});
  const [filterMode, setFilterMode] = useState('all'); // all, learning, unknown

  // Load vocabulary from CSV
  useEffect(() => {
    const loadVocabulary = async () => {
      setLoading(true);
      try {
        const gradeFile = selectedGrade <= 2 ? '1st_grade_vocabulary.csv' : '5th_grade_vocabulary.csv';
        const response = await fetch(`${import.meta.env.BASE_URL}assets/${gradeFile}`);
        const text = await response.text();
        const parsed = parseCSV(text);
        setVocabulary(parsed);
        setCurrentPage(0);
        setFlippedCards({});
      } catch (error) {
        console.error('Failed to load vocabulary:', error);
      }
      setLoading(false);
    };
    loadVocabulary();
  }, [selectedGrade]);

  // Load status from localStorage
  useEffect(() => {
    const storageKey = `flashcards_status_${user.id}_${selectedGrade}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setCardStatus(JSON.parse(saved));
      } catch {
        setCardStatus({});
      }
    } else {
      setCardStatus({});
    }
  }, [user.id, selectedGrade]);

  // Save status to localStorage
  const saveStatus = (word, status) => {
    const storageKey = `flashcards_status_${user.id}_${selectedGrade}`;
    const newStatus = { ...cardStatus, [word]: status };
    setCardStatus(newStatus);
    localStorage.setItem(storageKey, JSON.stringify(newStatus));
  };

  // Filter and shuffle vocabulary
  const filteredVocabulary = useMemo(() => {
    let filtered = vocabulary;
    if (filterMode === 'learning') {
      filtered = vocabulary.filter(v => cardStatus[v['Word/Phrase']] === 'learning');
    } else if (filterMode === 'unknown') {
      filtered = vocabulary.filter(v => cardStatus[v['Word/Phrase']] === 'unknown');
    } else if (filterMode === 'new') {
      filtered = vocabulary.filter(v => !cardStatus[v['Word/Phrase']]);
    }
    return shuffle(filtered);
  }, [vocabulary, filterMode, cardStatus]);

  // Get current page cards
  const currentCards = useMemo(() => {
    const start = currentPage * CARDS_PER_PAGE;
    return filteredVocabulary.slice(start, start + CARDS_PER_PAGE);
  }, [filteredVocabulary, currentPage]);

  const totalPages = Math.ceil(filteredVocabulary.length / CARDS_PER_PAGE);

  const toggleFlip = (word) => {
    setFlippedCards(prev => ({ ...prev, [word]: !prev[word] }));
  };

  // Stats
  const stats = useMemo(() => {
    const know = vocabulary.filter(v => cardStatus[v['Word/Phrase']] === 'know').length;
    const learning = vocabulary.filter(v => cardStatus[v['Word/Phrase']] === 'learning').length;
    const unknown = vocabulary.filter(v => cardStatus[v['Word/Phrase']] === 'unknown').length;
    return { know, learning, unknown, total: vocabulary.length };
  }, [vocabulary, cardStatus]);

  if (loading) {
    return (
      <div className="card text-center">
        <h2>Loading vocabulary...</h2>
      </div>
    );
  }

  return (
    <div className="card flashcard-page">
      <button className="btn btn-back" onClick={() => navigate('/')}>
        ← Back
      </button>

      <h1>Flash Cards</h1>

      {/* Grade selector */}
      <div className="grade-selector mt-10">
        <button
          className={`grade-btn ${selectedGrade === 1 ? 'active' : ''}`}
          onClick={() => setSelectedGrade(1)}
        >
          1st
        </button>
        <button
          className={`grade-btn ${selectedGrade === 5 ? 'active' : ''}`}
          onClick={() => setSelectedGrade(5)}
        >
          5th
        </button>
      </div>

      {/* Stats bar */}
      <div className="flashcard-stats">
        <div className="stat-item" style={{ color: STATUS_COLORS.know }}>
          <span className="stat-icon">✓</span>
          <span>Know: {stats.know}</span>
        </div>
        <div className="stat-item" style={{ color: STATUS_COLORS.learning }}>
          <span className="stat-icon">📚</span>
          <span>Learning: {stats.learning}</span>
        </div>
        <div className="stat-item" style={{ color: '#888' }}>
          <span className="stat-icon">★</span>
          <span>New: {stats.total - stats.know - stats.learning - stats.unknown}</span>
        </div>
      </div>

      {/* Filter buttons */}
      <div className="filter-buttons">
        <button
          className={`filter-btn ${filterMode === 'all' ? 'active' : ''}`}
          onClick={() => { setFilterMode('all'); setCurrentPage(0); }}
        >
          All ({vocabulary.length})
        </button>
        <button
          className={`filter-btn ${filterMode === 'new' ? 'active' : ''}`}
          onClick={() => { setFilterMode('new'); setCurrentPage(0); }}
        >
          New
        </button>
        <button
          className={`filter-btn ${filterMode === 'learning' ? 'active' : ''}`}
          onClick={() => { setFilterMode('learning'); setCurrentPage(0); }}
        >
          Learning ({stats.learning})
        </button>
        <button
          className={`filter-btn ${filterMode === 'unknown' ? 'active' : ''}`}
          onClick={() => { setFilterMode('unknown'); setCurrentPage(0); }}
        >
          Don't Know ({stats.unknown})
        </button>
      </div>

      {/* Cards grid */}
      {currentCards.length === 0 ? (
        <div className="text-center mt-20">
          <p>No cards in this category. Try a different filter!</p>
        </div>
      ) : (
        <>
          <div className="flashcard-grid">
            {currentCards.map((card, idx) => {
              const word = card['Word/Phrase'];
              const isFlipped = flippedCards[word];
              const status = cardStatus[word];

              return (
                <div
                  key={`${word}-${idx}`}
                  className={`flashcard ${isFlipped ? 'flipped' : ''}`}
                  onClick={() => toggleFlip(word)}
                >
                  <div className="flashcard-inner">
                    {/* Front */}
                    <div className="flashcard-front">
                      <span className="flashcard-word">{word}</span>
                      <span className="flashcard-pos">{card['Part of Speech']}</span>
                      <span className="flashcard-difficulty">{card['Difficulty']}</span>
                      {status && (
                        <span
                          className="flashcard-status-badge"
                          style={{ background: STATUS_COLORS[status] }}
                        >
                          {status === 'know' ? '✓' : status === 'learning' ? '📚' : '?'}
                        </span>
                      )}
                      <span className="tap-hint">Tap to reveal</span>
                    </div>

                    {/* Back */}
                    <div className="flashcard-back">
                      <p className="flashcard-definition">{card['Definition']}</p>
                      <div className="flashcard-examples">
                        <p className="example">"{card['Example Sentence 1']}"</p>
                        {card['Example Sentence 2'] && (
                          <p className="example">"{card['Example Sentence 2']}"</p>
                        )}
                      </div>

                      {/* Status buttons */}
                      <div className="status-buttons" onClick={e => e.stopPropagation()}>
                        <button
                          className={`status-btn know ${status === 'know' ? 'active' : ''}`}
                          onClick={() => saveStatus(word, 'know')}
                          title="I know this!"
                        >
                          ✓ Know
                        </button>
                        <button
                          className={`status-btn learning ${status === 'learning' ? 'active' : ''}`}
                          onClick={() => saveStatus(word, 'learning')}
                          title="Still learning"
                        >
                          📚 Learning
                        </button>
                        <button
                          className={`status-btn unknown ${status === 'unknown' ? 'active' : ''}`}
                          onClick={() => saveStatus(word, 'unknown')}
                          title="Don't understand"
                        >
                          ? Don't Know
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flashcard-pagination">
            <button
              className="btn btn-nav"
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {currentPage + 1} of {totalPages || 1}
            </span>
            <button
              className="btn btn-nav"
              onClick={() => {
                setCurrentPage(p => p + 1);
                setFlippedCards({});
              }}
              disabled={currentPage >= totalPages - 1}
            >
              Next 10 →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
