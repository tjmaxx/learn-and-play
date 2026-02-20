import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Static list of drawing assets served from client/public/assets/drawings/
const DRAWING_ASSETS = {
  animals:  ['bunny', 'butterfly', 'cat', 'dog', 'fish'],
  nature:   ['flower', 'rainbow', 'sun', 'tree'],
  objects:  ['heart', 'house', 'star'],
  people:   ['boy', 'girl'],
  scenes:   ['beach', 'park'],
  vehicles: ['airplane', 'boat', 'car', 'truck'],
};

const CATEGORY_LABELS = {
  animals:  'Animals',
  nature:   'Nature',
  objects:  'Objects',
  people:   'People',
  scenes:   'Scenes',
  vehicles: 'Vehicles',
};

function toDisplayName(name) {
  return name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export default function DrawingHome() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const BASE = import.meta.env.BASE_URL;

  const handleSketchSelect = (category, name) => {
    const url = `${BASE}assets/drawings/${category}/${name}.svg`;
    navigate('/drawing/canvas', {
      state: {
        category,
        sketch: { name: `${name}.svg`, url, displayName: toDisplayName(name) },
      },
    });
  };

  return (
    <div className="card" style={{ padding: '24px 4vw' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: '2rem' }}>Drawing</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-success" onClick={() => navigate('/drawing/my-drawings')} style={{ fontSize: '0.9rem', padding: '10px 16px' }}>
            My Drawings
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/')} style={{ fontSize: '0.9rem', padding: '10px 16px' }}>
            Back
          </button>
        </div>
      </div>

      {!selectedCategory ? (
        <>
          <h2 style={{ color: '#667eea', marginBottom: 16 }}>Choose a Category</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 16 }}>
            {Object.keys(DRAWING_ASSETS).map(cat => (
              <button
                key={cat}
                className="btn btn-game"
                style={{ padding: 20, fontSize: '1.2rem' }}
                onClick={() => setSelectedCategory(cat)}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <button
              className="btn btn-warning"
              onClick={() => setSelectedCategory(null)}
              style={{ fontSize: '0.9rem', padding: '8px 16px' }}
            >
              Back to Categories
            </button>
            <h2 style={{ color: '#667eea', margin: 0 }}>{CATEGORY_LABELS[selectedCategory]}</h2>
          </div>
          <p style={{ marginBottom: 16, color: '#666' }}>Click a picture to start coloring!</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 16 }}>
            {DRAWING_ASSETS[selectedCategory].map(name => (
              <div
                key={name}
                onClick={() => handleSketchSelect(selectedCategory, name)}
                style={{
                  background: '#fff', border: '3px solid #e0e0e0', borderRadius: 12,
                  padding: 10, cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center',
                }}
                onMouseOver={e => e.currentTarget.style.borderColor = '#667eea'}
                onMouseOut={e => e.currentTarget.style.borderColor = '#e0e0e0'}
              >
                <img
                  src={`${BASE}assets/drawings/${selectedCategory}/${name}.svg`}
                  alt={toDisplayName(name)}
                  style={{ width: '100%', height: 100, objectFit: 'contain' }}
                />
                <p style={{ margin: '8px 0 0', fontWeight: 600, fontSize: '0.9rem', textTransform: 'capitalize' }}>
                  {toDisplayName(name)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
