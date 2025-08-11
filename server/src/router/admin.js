// เอ็นด์พอยต์สำหรับแอดมิน: ปรับยอด, สร้างโค้ดเติม, รายงาน
import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

// ปรับยอดเงินผู้ใช้ (บวก/ลบ)
router.post('/users/:id/adjust', async (req, res) => {
  const { amount } = req.body; // + เพิ่ม, - ลด
  await pool.query('UPDATE users SET balance = balance + ? WHERE id=?', [amount, req.params.id]);
  await pool.query('INSERT INTO transactions (user_id, type, amount, meta) VALUES (?, \"admin_adjust\", ?, JSON_OBJECT(\"by\", ?))', [req.params.id, amount, req.user.email]);
  res.json({ ok: true });
});

// สร้างโค้ดเติมเงิน
router.post('/topup-codes', async (req, res) => {
  const { code, amount } = req.body; // หรือไม่ส่ง code ให้สุ่มฝั่งฟรอนต์
  const c = code || Math.random().toString(36).slice(2, 10).toUpperCase();
  await pool.query('INSERT INTO topup_codes (code, amount) VALUES (?, ?)', [c, amount]);
  res.json({ code: c, amount });
});

// ลิสต์โค้ดเติมที่ยังไม่ใช้
router.get('/topup-codes', async (req, res) => {
  const [rows] = await pool.query('SELECT code, amount, used_by, used_at FROM topup_codes ORDER BY created_at DESC');
  res.json(rows);
});

// รายงานทรานแซกชัน
router.get('/transactions', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 500');
  res.json(rows);
});

export default router;