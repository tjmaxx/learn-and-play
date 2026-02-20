import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

function toDisplayName(name) {
  return name.replace(/\.[^.]+$/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export default function MyDrawings({ user }) {
  const navigate = useNavigate();
  const [drawings, setDrawings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const BASE = import.meta.env.BASE_URL;

  useEffect(() => {
    const loadDrawings = async () => {
      const { data, error } = await supabase
        .from('user_drawings')
        .select('id, category, sketch_name, saved_path, drawing_path, updated_at')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (!error && data) {
        const withUrls = data.map(d => ({
          ...d,
          savedUrl: supabase.storage.from('drawings').getPublicUrl(d.saved_path).data.publicUrl,
        }));
        setDrawings(withUrls);
      }
      setLoading(false);
    };
    loadDrawings();
  }, [user.id]);

  const handleContinue = (drawing) => {
    const sketchName = drawing.sketch_name;
    const sketchUrl = `${BASE}assets/drawings/${drawing.category}/${sketchName}`;
    const drawingData = drawing.drawing_path
      ? supabase.storage.from('drawings').getPublicUrl(drawing.drawing_path).data.publicUrl
      : null;

    navigate('/drawing/canvas', {
      state: {
        category: drawing.category,
        sketch: { name: sketchName, url: sketchUrl, displayName: toDisplayName(sketchName) },
        drawingId: drawing.id,
        drawingData,
      },
    });
  };

  const handleDelete = async (drawing) => {
    setDeleting(drawing.id);
    setConfirmDelete(null);
    const paths = [drawing.saved_path, drawing.drawing_path].filter(Boolean);
    await supabase.storage.from('drawings').remove(paths);
    await supabase.from('user_drawings').delete().eq('id', drawing.id);
    setDrawings(prev => prev.filter(d => d.id !== drawing.id));
    setDeleting(null);
  };

  if (loading) {
    return <div className="card text-center"><h2>Loading...</h2></div>;
  }

  return (
    <div className="card" style={{ padding: '24px 4vw' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ margin: 0, fontSize: '2rem', color: '#764ba2' }}>My Drawings</h1>
        <button className="btn btn-primary" onClick={() => navigate('/drawing')} style={{ fontSize: '0.9rem', padding: '10px 16px' }}>
          Back to Drawing
        </button>
      </div>

      {drawings.length === 0 ? (
        <div className="text-center" style={{ padding: '40px 0' }}>
          <p style={{ fontSize: '1.2rem', color: '#888', marginBottom: 20 }}>
            You haven't saved any drawings yet!
          </p>
          <button className="btn btn-success" onClick={() => navigate('/drawing')} style={{ fontSize: '1.1rem', padding: '12px 24px' }}>
            Start Drawing
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 20 }}>
          {drawings.map(drawing => (
            <div
              key={drawing.id}
              style={{ background: '#fff', border: '3px solid #e0e0e0', borderRadius: 12, overflow: 'hidden', transition: 'all 0.2s' }}
              onMouseOver={e => e.currentTarget.style.borderColor = '#667eea'}
              onMouseOut={e => e.currentTarget.style.borderColor = '#e0e0e0'}
            >
              <img
                src={drawing.savedUrl}
                alt={drawing.sketch_name}
                style={{ width: '100%', height: 150, objectFit: 'contain', background: '#f9f9f9' }}
              />
              <div style={{ padding: 10 }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', margin: '0 0 4px', textTransform: 'capitalize' }}>
                  {toDisplayName(drawing.sketch_name)}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#888', margin: '0 0 8px' }}>
                  {new Date(drawing.updated_at).toLocaleDateString()}
                </p>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleContinue(drawing)}
                    style={{ flex: 1, fontSize: '0.8rem', padding: '6px 8px' }}
                  >
                    Continue
                  </button>
                  {confirmDelete === drawing.id ? (
                    <>
                      <button
                        onClick={() => handleDelete(drawing)}
                        disabled={deleting === drawing.id}
                        style={{ fontSize: '0.75rem', padding: '6px 8px', borderRadius: 6, background: '#f5576c', color: '#fff', border: 'none', cursor: 'pointer' }}
                      >
                        {deleting === drawing.id ? '...' : 'Yes'}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        style={{ fontSize: '0.75rem', padding: '6px 8px', borderRadius: 6, background: '#e0e0e0', color: '#333', border: 'none', cursor: 'pointer' }}
                      >
                        No
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(drawing.id)}
                      style={{ fontSize: '0.8rem', padding: '6px 8px', borderRadius: 6, background: '#f5576c', color: '#fff', border: 'none', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
