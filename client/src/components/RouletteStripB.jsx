// รูเร็ตแนวนอนแบบ B: สไตล์สลอต snap ทีละช่องให้หยุดตรงกลางชัดเจน
import { useEffect, useState } from 'react';

export default function RouletteStripB({ items = [], onResult, spinning }){
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!spinning) return;
    const targetIndex = Math.floor(Math.random()*items.length);
    const totalSteps = items.length*5 + targetIndex; // หมุนหลายรอบ
    let step = 0; let speed = 60; // ms ต่อสเต็ป

    const timer = setInterval(() => {
      setIndex((v)=> (v+1)%items.length);
      step++;
      if (step > totalSteps - 10) speed += 20; // หน่วงตอนท้าย
      if (step >= totalSteps) { clearInterval(timer); onResult?.(items[targetIndex]); }
    }, speed);

    return () => clearInterval(timer);
  }, [spinning]);

  const center = index;
  const getIdx = (i) => (i + items.length) % items.length;

  return (
    <div className="roulette-wrap" style={{height:140, display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div className="strip" style={{gap:16, alignItems:'center'}}>
        {[ -2,-1,0,1,2 ].map((d)=>{
          const it = items[getIdx(center+d)] || {};
          const active = d===0;
          return (
            <div className="item" key={d} style={{transform: active? 'scale(1.1)' : 'scale(0.95)', borderColor: active? '#4aa3ff':'#2a2f3b'}}>
              <img src={it.image_url || '/placeholders/empty.png'} alt={it.name||''} />
              <div style={{marginTop:6}}>{it.name||''}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}