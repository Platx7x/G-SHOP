// ยูทิลเรียก API ใส่ token อัตโนมัติ + จัด baseURL จาก location ปัจจุบัน
const API_BASE = '/api';

export function setToken(t){ localStorage.setItem('token', t); }
export function getToken(){ return localStorage.getItem('token'); }

async function request(path, method='GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method, headers, body: body?JSON.stringify(body):undefined });
  if (!res.ok) throw new Error((await res.json()).message || 'Request error');
  return res.json();
}

export const api = {
  health: () => request('/health'),
  register: (email, password) => request('/auth/register','POST',{email,password}),
  login: (email, password) => request('/auth/login','POST',{email,password}),
  bootstrapAdmin: () => request('/auth/bootstrap-admin','POST'),

  meBalance: () => request('/wallet/balance'),
  redeem: (code) => request('/wallet/redeem','POST',{code}),

  listRoulettes: () => request('/roulettes'),
  spin: (rid) => request(`/roulettes/${rid}/spin`, 'POST'),

  // admin
  createItem: (data) => request('/items','POST', data),
  updateItem: (id,data) => request(`/items/${id}`,'PUT', data),
  deleteItem: (id) => request(`/items/${id}`,'DELETE'),

  createRoulette: (data) => request('/roulettes','POST', data),
  setRouletteItems: (rid, items) => request(`/roulettes/${rid}/items`,'POST',{items}),

  adminAdjust: (uid, amount) => request(`/admin/users/${uid}/adjust`,'POST',{amount}),
  createTopupCode: (amount, code) => request('/admin/topup-codes','POST',{amount, code}),
  listTopupCodes: () => request('/admin/topup-codes'),
  listTx: () => request('/admin/transactions'),
};