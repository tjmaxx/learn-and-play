import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

const COLORS = [
  '#FF0000', '#FF6B00', '#FFD700', '#00FF00', '#00BFFF', '#0000FF', '#8B00FF',
  '#FF69B4', '#A0522D', '#000000', '#808080', '#FFFFFF',
];
const PEN_SIZES = [4, 8, 12, 20, 30];

export default function DrawingCanvas({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { category, sketch, drawingId, drawingData } = location.state || {};

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#FF0000');
  const [penSize, setPenSize] = useState(12);
  const [isEraser, setIsEraser] = useState(false);
  const [sketchImage, setSketchImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [currentDrawingId, setCurrentDrawingId] = useState(drawingId || null);

  const lastPos = useRef(null);

  useEffect(() => {
    if (!sketch) { navigate('/drawing'); return; }
    const img = new Image();
    img.onload = () => setSketchImage(img);
    img.onerror = () => navigate('/drawing');
    img.src = sketch.url;
  }, [sketch, navigate]);

  useEffect(() => {
    if (!sketchImage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (drawingData) {
      const savedImg = new Image();
      savedImg.onload = () => ctx.drawImage(savedImg, 0, 0);
      savedImg.src = drawingData;
    }
  }, [sketchImage, drawingData]);

  const getCanvasCoords = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }, []);

  const startDrawing = useCallback((e) => {
    e.preventDefault();
    setIsDrawing(true);
    lastPos.current = getCanvasCoords(e);
  }, [getCanvasCoords]);

  const draw = useCallback((e) => {
    if (!isDrawing || !canvasRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPos.current = pos;
  }, [isDrawing, color, penSize, isEraser, getCanvasCoords]);

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    lastPos.current = null;
  }, []);

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const handleSave = async () => {
    if (!canvasRef.current || !sketchImage || saving) return;
    setSaving(true);
    setSaveError('');

    try {
      const mergedCanvas = document.createElement('canvas');
      mergedCanvas.width = 500;
      mergedCanvas.height = 500;
      const mCtx = mergedCanvas.getContext('2d');
      mCtx.drawImage(canvasRef.current, 0, 0);
      mCtx.drawImage(sketchImage, 0, 0, 500, 500);

      const [mergedBlob, layerBlob] = await Promise.all([
        new Promise(res => mergedCanvas.toBlob(res, 'image/png')),
        new Promise(res => canvasRef.current.toBlob(res, 'image/png')),
      ]);

      const timestamp = Date.now();
      const savedPath   = `${user.id}/${timestamp}_saved.png`;
      const layerPathStr = `${user.id}/${timestamp}_layer.png`;

      const [savedUp, layerUp] = await Promise.all([
        supabase.storage.from('drawings').upload(savedPath, mergedBlob, { upsert: true }),
        supabase.storage.from('drawings').upload(layerPathStr, layerBlob, { upsert: true }),
      ]);

      if (savedUp.error) throw savedUp.error;

      const drawingPath = layerUp.error ? null : layerPathStr;
      const updatedAt = new Date().toISOString();

      let result;
      if (currentDrawingId) {
        result = await supabase
          .from('user_drawings')
          .update({ saved_path: savedPath, drawing_path: drawingPath, updated_at: updatedAt })
          .eq('id', currentDrawingId)
          .select('id')
          .single();
      } else {
        result = await supabase
          .from('user_drawings')
          .insert({ user_id: user.id, category, sketch_name: sketch.name, saved_path: savedPath, drawing_path: drawingPath })
          .select('id')
          .single();
      }

      if (result.error) throw result.error;
      setCurrentDrawingId(result.data.id);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSaveError('Save failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!sketch) return <div className="card text-center"><h2>Loading...</h2></div>;

  return (
    <div className="card" style={{ padding: '16px 3vw' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#667eea' }}>Coloring: {sketch.displayName}</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {saveError && <span style={{ color: '#f5576c', fontSize: '0.85rem' }}>{saveError}</span>}
          <button className="btn btn-success" onClick={handleSave} disabled={saving} style={{ fontSize: '0.9rem', padding: '8px 16px' }}>
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save'}
          </button>
          <button className="btn btn-warning" onClick={() => navigate('/drawing')} style={{ fontSize: '0.9rem', padding: '8px 16px' }}>
            Exit
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
          {COLORS.map(c => (
            <button key={c} onClick={() => { setColor(c); setIsEraser(false); }} style={{
              width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer',
              border: color === c && !isEraser ? '3px solid #333' : '2px solid #ccc',
              boxShadow: c === '#FFFFFF' ? 'inset 0 0 0 1px #ccc' : 'none',
            }} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {PEN_SIZES.map(size => (
            <button key={size} onClick={() => setPenSize(size)} style={{
              width: 36, height: 36, borderRadius: 8, cursor: 'pointer', background: '#fff',
              border: penSize === size ? '2px solid #667eea' : '2px solid #ccc',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: Math.min(size, 24), height: Math.min(size, 24), borderRadius: '50%', background: '#333' }} />
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setIsEraser(!isEraser)} style={{
            fontSize: '0.85rem', padding: '8px 12px', borderRadius: 8, cursor: 'pointer', border: 'none',
            background: isEraser ? '#667eea' : '#e0e0e0', color: isEraser ? '#fff' : '#333',
          }}>Eraser</button>
          <button onClick={clearCanvas} style={{
            fontSize: '0.85rem', padding: '8px 12px', borderRadius: 8,
            cursor: 'pointer', background: '#f5576c', color: '#fff', border: 'none',
          }}>Clear</button>
        </div>
      </div>

      <div style={{
        position: 'relative', width: '100%', maxWidth: 500, margin: '0 auto',
        aspectRatio: '1', border: '3px solid #667eea', borderRadius: 12, overflow: 'hidden', background: '#fff',
      }}>
        {sketchImage && (
          <img src={sketch.url} alt="" style={{
            position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
            pointerEvents: 'none', zIndex: 2,
          }} />
        )}
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{ width: '100%', height: '100%', cursor: 'crosshair', touchAction: 'none' }}
        />
      </div>
      <p style={{ textAlign: 'center', color: '#888', fontSize: '0.85rem', marginTop: 8 }}>
        Click and drag to color! The outline stays on top.
      </p>
    </div>
  );
}
