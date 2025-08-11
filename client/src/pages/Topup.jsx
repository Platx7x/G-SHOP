import { useState } from 'react';
import { api } from '../api';

export default function Topup(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [msg, setMsg] = useState('');

  const register = async () => {
    try{
      const { token } = await api.register(email, password);
      localStorage.setItem('token', token); setToken(token); setMsg('สมัครและล็อกอินแล้ว');
    }catch(e){ setMsg(e.message); }
  };
  const login = async () => {
    try{
      const { token } = await api.login(email, password);
      localStorage.setItem('token', token); setToken(token); setMsg('ล็อกอินสำเร็จ');
    }catch(e){ setMsg(e.message); }
  };

  const redeem = async () => {
    try{
      const r = await api.redeem(code); setMsg(`เติมสำเร็จ +${r.amount}`);
    }catch(e){ setMsg(e.message); }
  };

  return (
    <div className="container">
      <div className="nav">
        <a href="/">หน้าแรก</a>
        <a href="/topup">เติมเงิน</a>
        <a href="/admin">แอดมิน</a>
      </div>

      <div className="grid">
        <div className="card">
          <h3>เข้าสู่ระบบ/สมัคร</h3>
          <div className="form-row"><input className="input" placeholder="อีเมล" value={email} onChange={e=>setEmail(e.target.value)} /></div>
          <div className="form-row" style={{marginTop:8}}><input className="input" type="password" placeholder="รหัสผ่าน" value={password} onChange={e=>setPassword(e.target.value)} /></div>
          <div style={{display:'flex',gap:8,marginTop:8}}>
            <button className="btn" onClick={register}>สมัคร</button>
            <button className="btn" onClick={login}>ล็อกอิน</button>
          </div>
        </div>

        <div className="card">
          <h3>เติมเงินด้วยโค้ด</h3>
          <div className="form-row"><input className="input" placeholder="กรอกโค้ดเติม" value={code} onChange={e=>setCode(e.target.value)} /></div>
          <div style={{marginTop:8}}><button className="btn" onClick={redeem}>เติมเงิน</button></div>
          <p className="small" style={{marginTop:8}}>{msg}</p>
        </div>
      </div>
    </div>
  );
}