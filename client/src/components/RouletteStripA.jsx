// รูเร็ตแนวนอนแบบ A: แถบเลื่อนยาว มี inertia ชะลอจนหยุดที่รางวัล (สไตล์ CSGO)
import { useEffect, useRef, useState } from 'react';

export default function RouletteStripA({ items = [], onResult, spinning }){
  const stripRef = useRef(null);
  const [offset, setOffset] = useState(0); // ค่าการเลื่อน px

  // เมื่อเริ่มสปิน ให้สุ่มเป้าหมายและจำลองความเร่ง/หน่วง
  useEffect(() => {
    if (!spinning) return;

    // เลือก index เป้าจาก props.items แบบง่าย (ฟรอนต์ไม่ตัดสินผล แค่แสดงภาพ)
    const targetIndex = Math.floor(Math.random()*items.length);
    const itemWidth = 128; // กะจาก CSS (min-width 120 + gap)

    const targetPx = targetIndex * itemWidth;
    const loops = 6; // หมุนผ่านแถบหลายรอบให้รู้สึกลุ้น
    const totalDistance = loops*items.length*itemWidth + targetPx;

    let t = 0; const duration = 3500; // 3.5s
    const start = performance.now();

    const tick = (now) => {
      t = (now - start)/duration;
      if (t > 1) t = 1;
      // easeOutCubic เพื่อให้ช้าลงตอนท้าย
      const eased = 1 - Math.pow(1 - t, 3);
      const pos = eased * totalDistance;
      setOffset(-pos);
      if (t < 1) requestAnimationFrame(tick); else onResult?.(items[targetIndex]);
    };
    requestAnimationFrame(tick);
  }, [spinning]);

  return (
    <div className="roulette-wrap center-line" style={{height:140}}>
      <div className="strip" ref={stripRef} style={{ transform:`translateX(${offset}px)` }}>
        {Array.from({length: 20}).map((_,loop) => (
          items.map((it, i) => (
            <div className="item" key={`${loop}-${i}`}>
              <img src={it.image_url || '/placeholders/empty.png'} alt={it.name} />
              <div style={{marginTop:6}}>{it.name}</div>
            </div>
          ))
        ))}
      </div>
    </div>
  );
}