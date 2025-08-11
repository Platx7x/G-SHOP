// เชื่อมต่อ MySQL ด้วย mysql2/promise ให้เรียกใช้ง่ายและรองรับ async/await
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

// ใช้ DATABASE_URL รูปแบบ: mysql://USER:PASSWORD@HOST:PORT/DBNAME
export const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
});