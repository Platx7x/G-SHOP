import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// ดึงรายการรูเร็ต + ไอเทมภายใน (public)
router.get('/', async (req, res) => {
  const [rs] = await pool.query('SELECT * FROM roulettes WHERE active=1 ORDER BY id DESC');
  const roulettes = rs;
  for (const r of roulettes) {
    const [items] = await pool.query(
      `SELECT i.*, ri.weight FROM roulette_items ri
       JOIN items i ON i.id = ri.item_id WHERE ri.roulette_id=? AND i.active=1`,
      [r.id]
    );
    r.items = items;
  }
  res.json(roulettes);
});

// สร้างรูเร็ต (admin)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { name, style, cost_per_spin, active } = req.body;
  const [r] = await pool.query('INSERT INTO roulettes (name, style, cost_per_spin, active) VALUES (?, ?, ?, ?)', [name, style ?? 'A', cost_per_spin ?? 0, active ?? 1]);
  res.json({ id: r.insertId });
});

// กำหนดไอเทมภายในรูเร็ต (admin)
router.post('/:id/items', requireAuth, requireAdmin, async (req, res) => {
  const { items } = req.body; // [{item_id, weight}]
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM roulette_items WHERE roulette_id=?', [req.params.id]);
    for (const it of items ?? []) {
      await conn.query('INSERT INTO roulette_items (roulette_id, item_id, weight) VALUES (?, ?, ?)', [req.params.id, it.item_id, it.weight ?? 1]);
    }
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally {
    conn.release();
  }
});

// สปินรูเร็ต (ผู้ใช้)
router.post('/:id/spin', requireAuth, async (req, res) => {
  const rouletteId = req.params.id;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[r]] = await conn.query('SELECT * FROM roulettes WHERE id=? AND active=1 FOR UPDATE', [rouletteId]);
    if (!r) throw new Error('ไม่พบรูเร็ต');

    // เช็คยอดเงินพอไหม
    const [[u]] = await conn.query('SELECT balance FROM users WHERE id=? FOR UPDATE', [req.user.id]);
    if (!u) throw new Error('ไม่พบผู้ใช้');
    if (Number(u.balance) < Number(r.cost_per_spin)) throw new Error('ยอดเงินไม่พอ');

    // ดึงรายการไอเทมและน้ำหนัก
    const [items] = await conn.query(
      `SELECT i.id, i.name, i.image_url, i.price, ri.weight
       FROM roulette_items ri JOIN items i ON i.id=ri.item_id WHERE ri.roulette_id=? AND i.active=1`,
      [rouletteId]
    );
    if (!items.length) throw new Error('รูเร็ตนี้ยังไม่มีไอเทม');

    // สุ่มตามน้ำหนักแบบง่าย
    const total = items.reduce((a, b) => a + Number(b.weight), 0);
    let rnd = Math.random() * total;
    let chosen = items[0];
    for (const it of items) {
      if (rnd < it.weight) { chosen = it; break; }
      rnd -= it.weight;
    }

    // ตัดเงินผู้ใช้ + บันทึกทรานแซกชัน (เก็บผลลัพธ์ใน meta)
    await conn.query('UPDATE users SET balance = balance - ? WHERE id=?', [r.cost_per_spin, req.user.id]);
    await conn.query(
      'INSERT INTO transactions (user_id, type, amount, meta) VALUES (?, \"spin\", ?, JSON_OBJECT(\"roulette_id\", ?, \"item_id\", ?, \"item_name\", ?))',
      [req.user.id, r.cost_per_spin, r.id, chosen.id, chosen.name]
    );

    await conn.commit();
    res.json({ result: chosen, cost: r.cost_per_spin });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally {
    conn.release();
  }
});

export default router;