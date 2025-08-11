import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// ดูยอดเงินของตัวเอง
router.get('/balance', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT balance FROM users WHERE id=?', [req.user.id]);
  res.json({ balance: rows[0]?.balance ?? 0 });
});

// เติมเงินด้วยโค้ดเติม (ผู้ใช้ทั่วไป)
router.post('/redeem', requireAuth, async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ message: 'กรอกโค้ด' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM topup_codes WHERE code=? FOR UPDATE', [code]);
    if (!rows.length) throw new Error('โค้ดไม่ถูกต้อง');
    const c = rows[0];
    if (c.used_by) throw new Error('โค้ดถูกใช้แล้ว');
    await conn.query('UPDATE users SET balance = balance + ? WHERE id=?', [c.amount, req.user.id]);
    await conn.query('UPDATE topup_codes SET used_by=?, used_at=NOW() WHERE code=?', [req.user.id, code]);
    await conn.query('INSERT INTO transactions (user_id, type, amount, meta) VALUES (?, \"topup\", ?, JSON_OBJECT(\"code\", ?))', [req.user.id, c.amount, code]);
    await conn.commit();
    res.json({ message: 'เติมสำเร็จ', amount: c.amount });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally {
    conn.release();
  }
});

export default router;