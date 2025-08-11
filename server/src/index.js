// บูตเซิร์ฟเวอร์ Express + เปิด CORS + เสิร์ฟไฟล์ frontend build เมื่อพร้อม
import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

import auth from './routes/auth.js';
import wallet from './routes/wallet.js';
import items from './routes/items.js';
import roulettes from './routes/roulettes.js';
import admin from './routes/admin.js';

dotenv.config();

const app = express();
app.use(cors()); // โปรดล็อกโดเมนในโปรดักชัน
app.use(express.json());
app.use(morgan('dev'));

// ตรวจการเชื่อมต่อ DB อย่างง่าย
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// เส้นทาง API
app.use('/api/auth', auth);
app.use('/api/wallet', wallet);
app.use('/api/items', items);
app.use('/api/roulettes', roulettes);
app.use('/api/admin', admin);

// เสิร์ฟไฟล์ build ของ frontend (หลังจากรัน build แล้วคัดลอกมาที่ server/public)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDir));
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDir, 'index.html'));
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`API running on :${port}`));