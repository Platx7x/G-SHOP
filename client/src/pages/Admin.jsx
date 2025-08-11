import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Admin(){
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('change-this');
  const [status, setStatus] = useState('');

  const [itemName, setItemName] = useState('ไอเทมตัวอย่าง');
  const [itemImg, setItemImg] = useState('/placeholders/empty.png');
  const [itemPrice, setItemPrice] = useState(100);

  const [rouletteName, setRouletteName] = useState('รูเร็ตแบบ A');
  const [rouletteStyle, setRouletteStyle] = useState('A');
  const [rouletteCost, setRouletteCost] = useState(10);
  const [rid, setRid] = useState(null);
  const [items, setItems] = useState([]);

  const loginAdmin = async () => {
    try{
      await api.bootstrapAdmin();
      const { token } = await api.login(email, password);
      localStorage.setItem('token', token);
      setStatus('ล็อกอินแอดมินแล้ว');
    }catch(e){ setStatus(e.message); }
  };

  const createItem = async () => {
    try{
      const r = await api.createItem({ name:itemName, description:'', image_url:itemImg, price:itemPrice, active:1 });
      setStatus('สร้างไอเทม #' + r.id); loadItems();
    }catch(e){ setStatus(e.message); }
  };
  const loadItems = async () => {
    try{ const r = await fetch('/api/items').then(r=>r.json()); setItems(r);}catch{}
  };

  const createRoulette = async () => {
    try{
      const r = await api.createRoulette({ name:rouletteName, style:rouletteStyle, cost_per_spin:rouletteCost, active:1 });
      setRid(r.id); setStatus('สร้างรูเร็ต #' + r.id);
    }catch(e){ setStatus(e.message); }
  };

  const setRItems = async () => {
    try{
      if (!rid) return;
      // เลือกไอเทม 5 ชิ้นแรกเป็นตัวอย่าง น้ำหนัก 1 ทุกชิ้น แก้ไขได้ภายหลัง
      const first = items.slice(0,5).map(it=>({ item_id: it.id, weight: 1 }));
      await api.setRouletteItems(rid, first);
      setStatus('กำหนดไอเทมให้รูเร็ต #' + rid);
    }catch(e){ setStatus(e.message); }
  };

  const createTopup = async () => {
    try{
      const r = await api.createTopupCode(100);
      setStatus('โค้ดเติมใหม่: ' + r.code + ' (+100)');
    }catch(e){ setStatus(e.message); }
  };

  useEffect(()=>{ loadItems(); },[]);

  return (
    <div className="container">
      <div className="nav">
        <a href="/">หน้าแรก</a>
        <a href="/topup">เติมเงิน</a>
        <a href="/admin">แอดมิน</a>
      </div>

      <div className="grid">
        <div className="card">
          <h3>ล็อกอินแอดมิน / Bootstrap</h3>
          <div className="form-row"><input className="input" value={email} onChange={e=>setEmail(e.target.value)} /></div>
          <div className="form-row" style={{marginTop:8}}><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
          <div style={{marginTop:8}}><button className="btn" onClick={loginAdmin}>เข้าสู่ระบบแอดมิน</button></div>
        </div>

        <div className="card">
          <h3>สร้างไอเทม</h3>
          <div className="form-row"><input className="input" value={itemName} onChange={e=>setItemName(e.target.value)} /></div>
          <div className="form-row" style={{marginTop:8}}><input className="input" value={itemImg} onChange={e=>setItemImg(e.target.value)} /></div>
          <div className="form-row" style={{marginTop:8}}><input className="input" type="number" value={itemPrice} onChange={e=>setItemPrice(Number(e.target.value))} /></div>
          <div style={{marginTop:8}}><button className="btn" onClick={createItem}>บันทึกไอเทม</button></div>
        </div>

        <div className="card">
          <h3>สร้างรูเร็ต</h3>
          <div className="form-row"><input className="input" value={rouletteName} onChange={e=>setRouletteName(e.target.value)} /></div>
          <div className="form-row" style={{marginTop:8}}>
            <select className="input" value={rouletteStyle} onChange={e=>setRouletteStyle(e.target.value)}>
              <option value="A">แบบ A</option>
              <option value="B">แบบ B</option>
            </select>
          </div>
          <div className="form-row" style={{marginTop:8}}><input className="input" type="number" value={rouletteCost} onChange={e=>setRouletteCost(Number(e.target.value))} /></div>
          <div style={{marginTop:8}}><button className="btn" onClick={createRoulette}>บันทึกรูเร็ต</button></div>
          <div style={{marginTop:8}}><button className="btn" onClick={setRItems} disabled={!rid}>กำหนดไอเทมให้รูเร็ต #{rid||'-'}</button></div>
        </div>

        <div className="card">
          <h3>โค้ดเติมเงิน</h3>
          <button className="btn" onClick={createTopup}>สร้างโค้ด +100</button>
        </div>
      </div>

      <p className="small" style={{marginTop:12}}>{status}</p>
    </div>
  );
}