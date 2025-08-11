import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { hashPassword, verifyPassword } from '../utils/hash.js';

const router = Router();

// สมัครสมาชิกแบบง่าย: email + password
router.post('/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'กรอกอีเมล/รหัสผ่าน' });
  try {
    const [rows] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
    if (rows.length) return res.status(409).json({ message: 'อีเมลนี้มีผู้ใช้แล้ว' });
    const hash = await hashPassword(password);
    const [result] = await pool.query('INSERT INTO users (email, password_hash, role) VALUES (?, ?, \"user\")', [email, hash]);
    const userId = result.insertId;
    const token = jwt.sign({ id: userId, email, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (e) {
    res.status(500).json({ message: 'สมัครไม่สำเร็จ', error: e.message });
  }
});

// ล็อกอิน: รับ token กลับ
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'กรอกอีเมล/รหัสผ่าน' });
  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    const user = rows[0];
    const ok = await verifyPassword(user.password_hash, password);
    if (!ok) return res.status(401).json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (e) {
    res.status(500).json({ message: 'ล็อกอินล้มเหลว', error: e.message });
  }
});

// สร้างแอดมินเริ่มต้นจาก ENV ถ้ายังไม่มี (เรียกครั้งแรกหลังดีพลอย)
router.post('/bootstrap-admin', async (req, res) => {
  try {
    const email = process.env.ADMIN_EMAIL;
    const pass = process.env.ADMIN_PASSWORD;
    if (!email || !pass) return res.status(400).json({ message: 'ยังไม่ได้ตั้ง ADMIN_EMAIL/ADMIN_PASSWORD' });
    const [rows] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
    if (rows.length) return res.json({ message: 'admin exists' });
    const hash = await hashPassword(pass);
    await pool.query('INSERT INTO users (email, password_hash, role, balance) VALUES (?, ?, \"admin\", 0)', [email, hash]);
    res.json({ message: 'admin created' });
  } catch (e) {
    res.status(500).json({ message: 'สร้างแอดมินล้มเหลว', error: e.message });
  }
});

export default router;