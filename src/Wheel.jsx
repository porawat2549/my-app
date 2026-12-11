import { LogoMark } from "./ui.jsx";

const P = (a, r) => { const t = (a * Math.PI) / 180; return [150 + r * Math.sin(t), 150 - r * Math.cos(t)]; };
const f = (n) => n.toFixed(2);

// วาดอย่างเดียว: deg = มุมหมุนสะสม, anim = เปิดอนิเมชัน (รางวัลที่มีรูปจะแสดงรูปแทนอีโมจิ)
// สไตล์: ช่องแดงสลับดำ ขอบทองหนา เส้นแบ่งสีทอง ดุมกลางเป็นโลโก้ P
export default function Wheel({ prizes, deg, anim }) {
  const n = prizes.length, seg = 360 / Math.max(n, 1);
  const R = 128, big = n > 8;
  const sz = big ? 34 : 46, cy = big ? 52 : 56;
  // ช่องสลับ แดง/ดำ ถ้าจำนวนคี่ ช่องสุดท้ายใช้แดงเข้มเพื่อไม่ให้สีชนกับช่องแรก
  const fillOf = (i) => (n % 2 === 1 && n > 1 && i === n - 1 ? "url(#wRed2)" : i % 2 === 0 ? "url(#wRed)" : "url(#wBlk)");
  return (
    <div className={"wheel-wrap" + (anim ? " spinning" : "")}>
      <div className="pointer"><i /></div>
      <svg viewBox="0 0 300 300"
        style={{ transform: `rotate(${deg}deg)`, transition: anim ? "transform 5s cubic-bezier(.12,.7,.1,1)" : "none" }}>
        <defs>
          <linearGradient id="wGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0b0" /><stop offset=".3" stopColor="#e9b93a" />
            <stop offset=".6" stopColor="#9a6c12" /><stop offset="1" stopColor="#f6d77a" />
          </linearGradient>
          <radialGradient id="wRed" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="#3a0508" /><stop offset=".55" stopColor="#8e0f17" /><stop offset="1" stopColor="#c0141f" />
          </radialGradient>
          <radialGradient id="wRed2" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="#2a0306" /><stop offset=".6" stopColor="#6a0b11" /><stop offset="1" stopColor="#8a1018" />
          </radialGradient>
          <radialGradient id="wBlk" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="#000" /><stop offset=".6" stopColor="#101010" /><stop offset="1" stopColor="#262626" />
          </radialGradient>
          <clipPath id="wcp"><circle cx="150" cy={cy} r={sz / 2} /></clipPath>
        </defs>

        <circle cx="150" cy="150" r="148" fill="url(#wGold)" />
        <circle cx="150" cy="150" r="140" fill="#1a1204" />
        <circle cx="150" cy="150" r="137" fill="url(#wGold)" />
        <circle cx="150" cy="150" r={R + 4} fill="#050505" />

        {n === 0 && <>
          <circle cx="150" cy="150" r={R} fill="url(#wBlk)" />
          <text x="150" y="155" textAnchor="middle" fill="#b7a687" fontSize="14">ยังไม่มีรางวัล</text>
        </>}
        {n === 1 && <circle cx="150" cy="150" r={R} fill="url(#wRed)" />}
        {n > 1 && prizes.map((p, i) => {
          const [x1, y1] = P(i * seg, R), [x2, y2] = P((i + 1) * seg, R);
          return <path key={p.id} d={`M150 150 L${f(x1)} ${f(y1)} A${R} ${R} 0 ${seg > 180 ? 1 : 0} 1 ${f(x2)} ${f(y2)} Z`} fill={fillOf(i)} />;
        })}
        {n > 1 && prizes.map((p, i) => {
          const [x, y] = P(i * seg, R);
          return <line key={"l" + p.id} x1="150" y1="150" x2={f(x)} y2={f(y)} stroke="url(#wGold)" strokeWidth="2.4" />;
        })}

        {prizes.map((p, i) => (
          <g key={"t" + p.id} transform={`rotate(${(i + 0.5) * seg} 150 150)`}>
            {p.image ? (
              <image href={p.image} x={150 - sz / 2} y={cy - sz / 2} width={sz} height={sz} clipPath="url(#wcp)" preserveAspectRatio="xMidYMid slice" />
            ) : (
              <text x="150" y={cy + (big ? 7 : 10)} textAnchor="middle" fontSize={big ? 22 : 30}>{p.emoji}</text>
            )}
          </g>
        ))}

        <circle cx="150" cy="150" r="40" fill="#050505" />
        <circle cx="150" cy="150" r="38" fill="none" stroke="url(#wGold)" strokeWidth="3" />
      </svg>
      <div className="hub"><LogoMark size={64} /></div>
    </div>
  );
}
