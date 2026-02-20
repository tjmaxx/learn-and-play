import { Router } from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

const ASSETS_DIR = path.join(__dirname, '../../assets/drawings');
const SAVED_DIR = path.join(__dirname, '../../assets/saved-drawings');

// Ensure saved drawings directory exists
if (!fs.existsSync(SAVED_DIR)) {
  fs.mkdirSync(SAVED_DIR, { recursive: true });
}

// Get all categories (scan filesystem)
router.get('/categories', requireAuth, (req, res) => {
  try {
    if (!fs.existsSync(ASSETS_DIR)) {
      return res.json({ categories: [] });
    }
    const entries = fs.readdirSync(ASSETS_DIR, { withFileTypes: true });
    const categories = entries
      .filter(entry => entry.isDirectory())
      .map(entry => ({
        name: entry.name,
        displayName: entry.name.charAt(0).toUpperCase() + entry.name.slice(1).replace(/-/g, ' '),
      }));
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read categories' });
  }
});

// Get sketches in a category (scan filesystem)
router.get('/sketches/:category', requireAuth, (req, res) => {
  try {
    const categoryDir = path.join(ASSETS_DIR, req.params.category);
    if (!fs.existsSync(categoryDir)) {
      return res.json({ sketches: [] });
    }
    const files = fs.readdirSync(categoryDir);
    const sketches = files
      .filter(file => /\.(png|jpg|jpeg|svg|gif)$/i.test(file))
      .map(file => ({
        name: file,
        displayName: path.basename(file, path.extname(file)).replace(/-/g, ' '),
        url: `/api/drawings/asset/${req.params.category}/${file}`,
      }));
    res.json({ sketches });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read sketches' });
  }
});

// Serve sketch asset files
router.get('/asset/:category/:filename', (req, res) => {
  const filePath = path.join(ASSETS_DIR, req.params.category, req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Asset not found' });
  }
  res.sendFile(filePath);
});

// Serve saved drawing files
router.get('/saved-asset/:filename', requireAuth, (req, res) => {
  const filePath = path.join(SAVED_DIR, req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Saved drawing not found' });
  }
  res.sendFile(filePath);
});

// Save a drawing
router.post('/save', requireAuth, async (req, res) => {
  const { category, sketchName, imageData, drawingData, drawingId } = req.body;

  if (!category || !sketchName || !imageData) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Parse base64 image data
    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Generate unique filename
    const timestamp = Date.now();
    const filename = `${req.session.userId}_${category}_${sketchName.replace(/\.[^.]+$/, '')}_${timestamp}.png`;
    const savedPath = path.join(SAVED_DIR, filename);

    // Write file
    fs.writeFileSync(savedPath, buffer);

    if (drawingId) {
      // Update existing drawing
      await pool.query(
        `UPDATE user_drawings SET saved_path = $1, drawing_data = $2, updated_at = now()
         WHERE id = $3 AND user_id = $4`,
        [filename, drawingData || null, drawingId, req.session.userId]
      );
      res.json({ success: true, id: drawingId, filename });
    } else {
      // Insert new drawing
      const result = await pool.query(
        `INSERT INTO user_drawings (user_id, category, sketch_name, saved_path, drawing_data)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [req.session.userId, category, sketchName, filename, drawingData || null]
      );
      res.json({ success: true, id: result.rows[0].id, filename });
    }
  } catch (err) {
    console.error('Save drawing error:', err);
    res.status(500).json({ error: 'Failed to save drawing' });
  }
});

// Get user's saved drawings
router.get('/my-drawings', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, category, sketch_name, saved_path, drawing_data, created_at, updated_at
       FROM user_drawings WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [req.session.userId]
    );
    const drawings = result.rows.map(d => ({
      id: d.id,
      category: d.category,
      sketchName: d.sketch_name,
      savedUrl: `/api/drawings/saved-asset/${d.saved_path}`,
      sketchUrl: `/api/drawings/asset/${d.category}/${d.sketch_name}`,
      drawingData: d.drawing_data,
      createdAt: d.created_at,
      updatedAt: d.updated_at,
    }));
    res.json({ drawings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load drawings' });
  }
});

// Get a specific saved drawing
router.get('/load/:id', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, category, sketch_name, saved_path, drawing_data
       FROM user_drawings WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drawing not found' });
    }
    const d = result.rows[0];
    res.json({
      id: d.id,
      category: d.category,
      sketchName: d.sketch_name,
      sketchUrl: `/api/drawings/asset/${d.category}/${d.sketch_name}`,
      drawingData: d.drawing_data,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load drawing' });
  }
});

// Delete a saved drawing
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    // Get the drawing to find the file path
    const result = await pool.query(
      'SELECT saved_path FROM user_drawings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Drawing not found' });
    }

    // Delete the file
    const filePath = path.join(SAVED_DIR, result.rows[0].saved_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await pool.query('DELETE FROM user_drawings WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete drawing' });
  }
});

export default router;
