import { Router } from 'express';
import { pool } from '../db.js';
import { requireAdmin } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// รายการไอเทมทั้งหมด (public)
router.get('/', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM items WHERE active=1 ORDER BY id DESC');
  res.json(rows);
});

// สร้าง/แก้ไข/ลบ (admin)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { name, description, image_url, price, active } = req.body;
  const [r] = await pool.query('INSERT INTO items (name, description, image_url, price, active) VALUES (?, ?, ?, ?, ?)', [name, description ?? '', image_url ?? '', price ?? 0, active ?? 1]);
  res.json({ id: r.insertId });
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { name, description, image_url, price, active } = req.body;
  await pool.query('UPDATE items SET name=?, description=?, image_url=?, price=?, active=? WHERE id=?', [name, description ?? '', image_url ?? '', price ?? 0, active ?? 1, req.params.id]);
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  await pool.query('DELETE FROM items WHERE id=?', [req.params.id]);
  res.json({ ok: true });
});

export default router;