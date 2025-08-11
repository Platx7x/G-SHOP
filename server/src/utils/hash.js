// รวมฟังก์ชัน hash/check รหัสผ่าน ด้วย argon2 เพื่อความปลอดภัย
import argon2 from 'argon2';

export async function hashPassword(plain) {
  return argon2.hash(plain);
}

export async function verifyPassword(hash, plain) {
  return argon2.verify(hash, plain);
}