import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "./api.js";
import { toast, base } from "./alert.js";

export const PRIZE_CAT = { card: "บัตรเติมเงิน", game_id: "ไอดีเกม", other: "อื่นๆ", none: "ไม่ได้รางวัล", product: "สินค้าจากร้าน" };
export const baht = (n) => Number(n).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtFull = (t) => new Date(t * 1000).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "medium" });
export const fmtTime = (t) => new Date(t * 1000).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });

export function dayLabel(t) {
  const d = new Date(t * 1000), n = new Date(), y = new Date();
  y.setDate(n.getDate() - 1);
  if (d.toDateString() === n.toDateString()) return "วันนี้";
  if (d.toDateString() === y.toDateString()) return "เมื่อวาน";
  return d.toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
}
export function ago(t) {
  if (!t) return "ยังไม่เคย";
  const s = Math.max(0, Math.floor(Date.now() / 1000 - t));
  if (s < 60) return "เมื่อสักครู่";
  if (s < 3600) return Math.floor(s / 60) + " นาทีที่แล้ว";
  if (s < 86400) return Math.floor(s / 3600) + " ชม.ที่แล้ว";
  return Math.floor(s / 86400) + " วันที่แล้ว";
}
export function uaLabel(ua) {
  if (!ua) return "-";
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows"
    : /Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "อุปกรณ์อื่น";
  const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "เบราว์เซอร์";
  return `${os} · ${br}`;
}

// เดิมเป็น toast ในหน้า ตอนนี้ใช้ SweetAlert2 (คืนค่า [show, null] เพื่อให้โค้ดเดิมใช้ต่อได้)
export function useToast() {
  return [(msg, type = "ok") => toast(msg, type === "er" ? "error" : "success"), null];
}

export function Skeleton() {
  return (
    <div className="page">
      <div className="card sk" style={{ height: 150, marginTop: 70 }} />
      <div className="card sk" style={{ height: 220 }} />
    </div>
  );
}

const today = () => new Date().toLocaleDateString("sv-SE"); // yyyy-mm-dd ตามเวลาท้องถิ่น
const safe = (fn, d) => { try { return fn(); } catch { return d; } };

// แจ้งเตือนให้เปิด 2FA (ทั้ง user และ admin) กด "ไม่ต้องแสดงวันนี้" ได้
// ไม่รบกวนซ้ำ: ถ้ากดปิดวันนี้จะไม่ขึ้นอีกจนกว่าจะข้ามวัน / กด "ไว้ทีหลัง" = ไม่ขึ้นอีกในแท็บนี้
function useTwoFaReminder(user) {
  const nav = useNavigate();
  useEffect(() => {
    if (!user || user.totp_enabled !== false) return; // mock mode ไม่มีค่านี้ จึงไม่แจ้งเตือน
    if (safe(() => localStorage.getItem("2fa_hide") === today(), false)) return;
    if (safe(() => sessionStorage.getItem("2fa_later") === "1", false)) return;
    const t = setTimeout(async () => {
      const r = await base.fire({
        icon: "warning", title: "เพิ่มความปลอดภัยด้วย 2FA",
        html: "บัญชีของคุณยังไม่ได้เปิดการยืนยันตัวตนสองชั้น (2FA)<br/>ใช้แอป Google Authenticator / Authy สแกนครั้งเดียว ใช้เวลาไม่ถึง 1 นาที",
        showCancelButton: true, showDenyButton: true, reverseButtons: true,
        confirmButtonText: "ตั้งค่าเลย", cancelButtonText: "ไว้ทีหลัง", denyButtonText: "ไม่ต้องแสดงวันนี้",
      });
      if (r.isConfirmed) nav("/security");
      else if (r.isDenied) safe(() => localStorage.setItem("2fa_hide", today()));
      else safe(() => sessionStorage.setItem("2fa_later", "1"));
    }, 1400);
    return () => clearTimeout(t);
  }, [user && user.id, user && user.totp_enabled]);
}

export const BRAND = "PorawatShop";
export const TAGLINE = "THE BEST OF GAME STORE CENTER";
// ช่องทางติดต่อ — แก้ข้อความตรงนี้ได้เลย
export const CONTACT_HTML = "ติดต่อแอดมินได้ทาง LINE / Facebook<br/>ทุกวัน 09:00 – 24:00 น.";

const ICONS = {
  home: "M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  grid: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  user: "M12 4a4 4 0 1 0 .01 0 M4 21c0-4 4-6 8-6s8 2 8 6",
  clip: "M9 3h6v3H9z M7 5H5v16h14V5h-2 M9 11h6 M9 15h6",
  headset: "M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v5H4z M17 14h3v5h-3z M20 19c0 2-3 3-6 3",
  mail: "M3 5h18v14H3z M3 7l9 6 9-6",
  bell: "M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z M10 21h4",
  globe: "M12 3a9 9 0 1 0 .01 0 M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5",
  cart: "M3 4h3l2.5 11h9L20 7H7 M10 20h.01 M17 20h.01",
  gamepad: "M7 8h10a4 4 0 0 1 4 4v2a3 3 0 0 1-5.2 2L14 14h-4l-1.8 2A3 3 0 0 1 3 14v-2a4 4 0 0 1 4-4z M8 10.5v3 M6.5 12h3 M16 11h.01 M18 13h.01",
  card: "M3 6h18v13H3z M3 10h18 M7 15h4",
  gift: "M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9S10 4 8 5s0 4 4 4 M12 9s2-5 4-4 0 4-4 4",
  phone: "M7 2h10v20H7z M11 18h2",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  chev: "M9 6l6 6-6 6",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  fire: "M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z",
  diamond: "M6 4h12l4 6-10 11L2 10z M2 10h20 M9 4l-2 6 5 11 5-11-2-6",
  ticket: "M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4v0a2 2 0 0 0 0-4V6H3z M14 6v12",
  wallet: "M3 7h16a2 2 0 0 1 2 2v10H5a2 2 0 0 1-2-2z M3 7l12-3v3 M16 14h.01",
  chat: "M4 5h16v11H9l-5 4z",
  crown: "M3 8l4 4 5-7 5 7 4-4-2 11H5z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
};
export const ICON_KEYS = Object.keys(ICONS).filter((k) => !["menu", "chev", "user", "mail", "bell", "globe", "home", "grid", "clip", "headset"].includes(k));
export function Icon({ n, size = 24, sw = 1.7 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[n] || ICONS.star} />
    </svg>
  );
}

export function LogoMark({ size = 64 }) {
  return (
    <svg className="logomark" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" /><stop offset=".45" stopColor="#e2b53c" /><stop offset="1" stopColor="#8a6414" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="#050505" stroke="url(#lg)" strokeWidth="4" />
      <circle cx="50" cy="50" r="39" fill="none" stroke="url(#lg)" strokeWidth="1" opacity=".6" />
      <text x="50" y="68" textAnchor="middle" fontSize="58" fontWeight="800" fontFamily="Prompt, sans-serif" fill="url(#lg)">P</text>
    </svg>
  );
}

export function Navbar({ user, balance }) {
  const [open, setOpen] = useState(false);
  const [uopen, setUopen] = useState(false);
  const box = useRef(null);
  const ubox = useRef(null);
  const { pathname } = useLocation();
  useTwoFaReminder(user);
  useEffect(() => { setOpen(false); setUopen(false); }, [pathname]);
  useEffect(() => {
    const h = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
      if (ubox.current && !ubox.current.contains(e.target)) setUopen(false);
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, []);
  const links = [["/", "🛍️ ร้านค้า"], ["/wheel", "🎡 วงล้อลุ้นรางวัล"]];
  if (user) links.push(["/dashboard", "👛 บัญชีของฉัน"], ["/security", "🔐 ความปลอดภัย / 2FA"]);
  if (user && user.role === "admin") links.push(["/admin", "⚙️ จัดการระบบ"]);
  const out = async () => { await logout(); location.assign("/"); };
  const name = user ? user.email.split("@")[0] : "";
  return (
    <>
      <div className="ubar"><div className="in">
        {user ? (<>
          <Link className="topup" to="/dashboard">เติมเครดิต</Link>
          <Link className="ib" to="/dashboard" aria-label="กล่องข้อความ"><Icon n="mail" size={22} /></Link>
          <Link className="ib" to="/dashboard" aria-label="แจ้งเตือน"><Icon n="bell" size={22} /></Link>
          <Link className="ib" to="/wheel" aria-label="ภาษา"><Icon n="globe" size={22} /></Link>
          <div className="sp" />
          <Link className="bal" to="/dashboard" title="ยอดเงินคงเหลือ">฿{baht(balance ?? user.balance)}</Link>
          <div className="umenu" ref={ubox}>
            <button onClick={() => setUopen(!uopen)}><Icon n="user" size={20} /><span className="nm">{name}</span><span className="caret">▾</span></button>
            {uopen && (
              <div className="dd">
                <div className="who">{user.email}{user.role === "admin" && <span className="badge admin" style={{ marginLeft: 8 }}>admin</span>}</div>
                <Link to="/dashboard">👛 บัญชีของฉัน</Link>
                <Link to="/security">🔐 ความปลอดภัย / 2FA {user.totp_enabled === false && <span className="dotwarn" />}</Link>
                {user.role === "admin" && <Link to="/admin">⚙️ จัดการระบบ</Link>}
                <hr />
                <button onClick={out}>🚪 ออกจากระบบ</button>
              </div>
            )}
          </div>
        </>) : (<>
          <Link className="ib" to="/wheel" aria-label="ภาษา"><Icon n="globe" size={22} /></Link>
          <div className="sp" />
          <Link className="ghostb" to={"/login?next=" + encodeURIComponent(pathname)}>เข้าสู่ระบบ</Link>
          <Link className="topup" to="/register">สมัครสมาชิก</Link>
        </>)}
      </div></div>
      <header className="hdr"><div className="in">
        <Link className="brandx" to="/">
          <LogoMark size={64} />
          <div className="bt"><b>{BRAND.toUpperCase()}</b><small>{TAGLINE}</small></div>
        </Link>
        <div className="sp" />
        <div className="menu" ref={box}>
          <button className="menubtn" onClick={() => setOpen(!open)} aria-label="เมนู"><Icon n="menu" size={22} /><span>เมนู</span></button>
          {open && (
            <div className="dd">
              {links.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}
              <hr />
              <button onClick={() => { setOpen(false); base.fire({ title: "ติดต่อเรา", html: CONTACT_HTML, confirmButtonText: "ตกลง" }); }}>🎧 ติดต่อเรา</button>
            </div>
          )}
        </div>
      </div></header>
    </>
  );
}
// ชื่อเดิม (ให้โค้ดเก่าที่ import Topbar ยังใช้ได้)
export const Topbar = Navbar;

export function BottomNav({ role, guest }) {
  const { pathname, hash } = useLocation();
  const nav = useNavigate();
  const primary = guest ? ["/login", "บัญชี"] : ["/dashboard", "บัญชี"];
  const homeOn = pathname === "/" && hash !== "#products";
  const svcOn = pathname === "/" && hash === "#products";
  const goSvc = (e) => {
    e.preventDefault();
    if (pathname === "/") { document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", "/#products"); nav("/#products", { replace: true }); }
    else nav("/#products");
  };
  const contact = () => base.fire({ title: "ติดต่อเรา", html: CONTACT_HTML, confirmButtonText: "ตกลง" });
  return (
    <div className="bnav"><div className="in">
      <Link to="/" className={homeOn ? "on" : ""}><Icon n="home" /><span>หน้าแรก</span></Link>
      <Link to="/#products" onClick={goSvc} className={svcOn ? "on" : ""}><Icon n="grid" /><span>บริการ</span></Link>
      <Link to={primary[0]} className={"primary " + (pathname === primary[0] ? "on" : "")}><b><Icon n="user" size={28} sw={1.8} /></b><span>{primary[1]}</span></Link>
      <Link to={guest ? "/login" : role === "admin" ? "/admin" : "/dashboard"} className={pathname === "/admin" ? "on" : ""}><Icon n="clip" /><span>{role === "admin" ? "จัดการ" : "รายการของฉัน"}</span></Link>
      <a href="#contact" onClick={(e) => { e.preventDefault(); contact(); }}><Icon n="headset" /><span>ติดต่อเรา</span></a>
    </div></div>
  );
}
