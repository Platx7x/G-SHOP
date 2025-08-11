import { useEffect, useState } from 'react';
import { api } from '../api';
import RouletteStripA from '../components/RouletteStripA';
import RouletteStripB from '../components/RouletteStripB';

export default function Home(){
  const [roulettes, setRoulettes] = useState([]);
  const [spinningA, setSpinningA] = useState(false);
  const [spinningB, setSpinningB] = useState(false);
  const [msg, setMsg] = useState('');
  const [balance, setBalance] = useState(0);

  const load = async () => {
    const r = await api.listRoulettes();
    setRoulettes(r);
    try{ const b = await api.meBalance(); setBalance(b.balance); }catch{}
  };
  useEffect(()=>{ load(); },[]);

  const spin = async (r) => {
    setMsg('');
    if (r.style==='A') setSpinningA(true); else setSpinningB(true);
    try {
      const res = await api.spin(r.id); // ตัดเงิน + สุ่มผลฝั่งเซิร์ฟเวอร์
      setMsg(`ได้รางวัล: ${res.result.name}`);
      setBalance((v)=> v - Number(res.cost));
    } catch (e) {
      setMsg(e.message);
    } finally {
      setTimeout(()=>{ r.style==='A'? setSpinningA(false): setSpinningB(false); }, 100);
    }
  };

  return (
    <div className="container">
      <div className="nav">
        <a href="/">หน้าแรก</a>
        <a href="/topup">เติมเงิน</a>
        <a href="/admin">แอดมิน</a>
      </div>

      <h2>ยอดเงิน: {balance.toFixed(2)} ฿</h2>
      <p className="small">* รูเร็ตแต่ละอันมีค่าใช้จ่ายต่อการสปินตามที่แอดมินตั้งค่า</p>

      <div className="grid grid-2">
        {roulettes.map(r => (
          <div key={r.id} className="card">
            <h3>{r.name} (แบบ {r.style}) – {Number(r.cost_per_spin).toFixed(2)} ฿/สปิน</h3>
            {r.style==='A' ? (
              <RouletteStripA items={r.items} spinning={spinningA} onResult={(it)=>{}} />
            ):(
              <RouletteStripB items={r.items} spinning={spinningB} onResult={(it)=>{}} />
            )}
            <div style={{display:'flex',gap:8,marginTop:12}}>
              <button className="btn" disabled={(r.style==='A'?spinningA:spinningB)} onClick={()=>spin(r)}>สปิน</button>
            </div>
          </div>
        ))}
      </div>

      {msg && <p style={{marginTop:12}}>{msg}</p>}
    </div>
  );
}