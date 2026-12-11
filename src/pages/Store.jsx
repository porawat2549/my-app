import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useOptionalUser } from "../useAuth.js";
import { products, services } from "../api.js";
import { Navbar, BottomNav, Icon, baht } from "../ui.jsx";
import { Cover } from "../Media.jsx";
import { fail } from "../alert.js";

// สไลด์แบนเนอร์ (แก้ข้อความ/สีได้ตรงนี้)
const SLIDES = [
  { t: "กล่องลุ้นไอดีเกม", s: "เริ่มต้น 1 บาท ลุ้นเพลินๆ แต่ดอกอย่างมีสติ!", e: "🎁", bg: "linear-gradient(120deg,#2a0508,#8e0f17 60%,#e9b93a)", to: "/wheel" },
  { t: "ไอดีเกม บัตรเติมเงิน", s: "ส่งทันทีหลังชำระ ตลอด 24 ชั่วโมง", e: "💎", bg: "linear-gradient(120deg,#0b0b0b,#4a0a10 55%,#c0141f)", to: "#products" },
  { t: "หมุนวงล้อลุ้นรางวัล", s: "ลุ้นไอดีเกม โค้ด และของรางวัลมากมาย", e: "🎡", bg: "linear-gradient(120deg,#120d02,#6b4a0c 60%,#f4c430)", to: "/wheel" },
];

function Banner({ nav }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => { if (!play) return; const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 5000); return () => clearInterval(t); }, [play]);
  const go = (d) => setI((x) => (x + d + SLIDES.length) % SLIDES.length);
  const click = (to) => (to.startsWith("#") ? document.getElementById(to.slice(1))?.scrollIntoView({ behavior: "smooth" }) : nav(to));
  return (
    <div className="bn">
      <div className="track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {SLIDES.map((x) => (
          <div key={x.t} className="slide" style={{ background: x.bg }} onClick={() => click(x.to)}>
            <div className="tx"><h2>{x.t}</h2><p>{x.s}</p></div>
            <div className="art">{x.e}</div>
          </div>
        ))}
      </div>
      <button className="arr l" onClick={() => go(-1)} aria-label="ก่อนหน้า">‹</button>
      <button className="arr r" onClick={() => go(1)} aria-label="ถัดไป">›</button>
      <button className="pz" onClick={() => setPlay(!play)} aria-label={play ? "หยุด" : "เล่น"}>{play ? "❚❚" : "▶"}</button>
      <div className="dots">{SLIDES.map((_, k) => <i key={k} className={k === i ? "on" : ""} />)}</div>
    </div>
  );
}

// หน้าแรก = หน้าร้านค้า ทุกคนดูได้ ต้องล็อกอินตอนกดซื้อเท่านั้น
export default function Store() {
  const { user, loaded } = useOptionalUser();
  const nav = useNavigate();
  const { hash } = useLocation();
  const [list, setList] = useState(null);
  const [q, setQ] = useState("");
  const [svc, setSvc] = useState(null);
  useEffect(() => { services().then(setSvc).catch(() => setSvc([])); }, []);
  useEffect(() => { products().then(setList).catch((e) => { setList([]); fail("โหลดสินค้าไม่สำเร็จ", e.message); }); }, []);
  useEffect(() => { if (hash === "#products") setTimeout(() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }), 120); }, [hash, list]);
  const shown = useMemo(() => (list || []).filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase())), [list, q]);
  // ลิงก์ของบริการ: # = เลื่อนในหน้า, / = หน้าในเว็บ, http(s) = เว็บภายนอก
  const tile = (to) => {
    if (!to) return;
    if (to.startsWith("#")) document.getElementById(to.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else if (/^https?:\/\//i.test(to)) window.open(to, "_blank", "noopener,noreferrer");
    else nav(to);
  };
  return (
    <>
      <Navbar user={user} />
      <div className="page wide">
        <Banner nav={nav} />

        <form className="sbar" onSubmit={(e) => { e.preventDefault(); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input placeholder="ค้นหาสินค้า เช่น Garena ROV Mobile" value={q} onChange={(e) => setQ(e.target.value)} aria-label="ค้นหาสินค้า" />
          <button type="submit">ค้นหา</button>
        </form>

        {svc && !!svc.length && (
          <div className="tiles">
            {svc.map((x) => (
              <button key={x.id} className="tile" onClick={() => tile(x.link)}>
                {x.image ? <img src={x.image} alt="" /> : <Icon n={x.icon || "star"} size={44} sw={1.5} />}
                <span>{x.title}</span>
              </button>
            ))}
          </div>
        )}
        {!svc && <div className="tiles">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="tile sk" />)}</div>}

        {!user && loaded && (
          <div className="cta2">
            <div className="grow"><b>สมัครสมาชิกฟรี</b><div className="mu sm">เติมเงิน ซื้อสินค้า และหมุนวงล้อได้ทันที</div></div>
            <Link className="btn sm" style={{ display: "inline-grid", placeItems: "center" }} to="/register">สมัครเลย</Link>
          </div>
        )}

        <h2 className="title" id="products">สินค้าทั้งหมด</h2>

        {!list && <div className="grid">{[0, 1, 2, 3].map((i) => <div key={i} className="pcard sk" style={{ height: 230 }} />)}</div>}
        {list && !list.length && <div className="empty">ร้านยังไม่มีสินค้า<br /><span className="sm">แอดมินเพิ่มสินค้าได้ที่ จัดการ → สินค้า</span></div>}
        {list && !!list.length && !shown.length && <div className="empty">ไม่พบสินค้าที่ค้นหา</div>}
        <div className="grid g4">
          {shown.map((p) => {
            const hasVid = (p.media || []).some((m) => m.type !== "image");
            return (
              <Link key={p.id} className="pcard" to={"/product/" + p.id}>
                <div className="cov">
                  <Cover media={p.media} />
                  <span className={"tag" + (p.stock ? "" : " out")}>{p.stock ? `เหลือ ${p.stock}` : "สินค้าหมด"}</span>
                  {hasVid && <span className="play">▶</span>}
                </div>
                <div className="bd">
                  <div className="nm">{p.name}</div>
                  <div className="pr">฿{baht(p.price)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
      <BottomNav role={user?.role} guest={loaded && !user} />
    </>
  );
}
