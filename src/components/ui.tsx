"use client";

import Link from "next/link";
import { useId, type CSSProperties, type ReactNode } from "react";
import { ICONS3D } from "@/lib/icons3d-data";

const LINE: Record<string, string> = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  folderup: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M7 15l3-3 2 2 4-4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  spark: '<path d="M11 3l1.9 5.1L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.9z"/><path d="M19 3v4M17 5h4"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  filter: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  doc: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/>',
};

export function Icon({ name, size = 22, color = "currentColor", stroke = 2 }: { name: string; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" style={{ display: "block", flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: LINE[name] || "" }} />
  );
}

export function Icon3D({ name, size = 40 }: { name: string; size?: number }) {
  // 같은 아이콘이 숨겨진 영역(모바일/PC)에도 있으면 그라데이션 id가 겹쳐 안 보이므로, 아이콘마다 id를 따로 붙여요
  const uidp = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = (ICONS3D[name] || "").replace(/id="([^"]+)"/g, `id="$1${uidp}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${uidp})`).replace(/href="#([^"]+)"/g, `href="#$1${uidp}"`);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"
      style={{ display: "block", flexShrink: 0, filter: "drop-shadow(0 3px 4px rgba(30,27,75,0.12))" }}
      dangerouslySetInnerHTML={{ __html: html }} />
  );
}

export function Mark({ size = 28, mono }: { size?: number; mono?: "white" }) {
  const body = mono ? "#FFFFFF" : "#4F46E5";
  const line = mono ? "#4F46E5" : "#FFFFFF";
  return (
    <svg width={Math.round(size * 1.2)} height={size} viewBox="0 0 120 100" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path d="M0 12 A12 12 0 0 1 12 0 H42 A8 8 0 0 1 49 4 L56 14 H0 Z" fill={body} />
      <path d="M0 22 A10 10 0 0 1 10 12 H110 A10 10 0 0 1 120 22 V90 A10 10 0 0 1 110 100 H10 A10 10 0 0 1 0 90 Z" fill={body} />
      <path d="M24 80 L46 60 L62 72 L90 44" fill="none" stroke={line} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ size = 26, href = "/" }: { size?: number; href?: string }) {
  return (
    <Link href={href} aria-label="커리로그 홈" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
      <Mark size={size} />
      <span style={{ fontWeight: 700, fontSize: size * 0.8, letterSpacing: "-0.03em", color: "var(--d)" }}>
        Career<span style={{ color: "var(--p)" }}>Log</span>
      </span>
    </Link>
  );
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", background: "var(--l)", color: "var(--p)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.34, flexShrink: 0 }}>
      {name.slice(-2)}
    </span>
  );
}

export function Card({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <section className={`card ${className}`} style={style}>{children}</section>;
}

export function Chip({ on, children, onClick, small }: { on?: boolean; children: ReactNode; onClick?: () => void; small?: boolean }) {
  return (
    <button type="button" className={`chip ${on ? "on" : ""} ${small ? "sm" : ""}`} aria-pressed={!!on} onClick={onClick}>
      {children}
    </button>
  );
}

export function Field({ label, value, onChange, multiline, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string; type?: string;
}) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {multiline ? (
        <textarea rows={Math.min(6, Math.max(2, Math.ceil((value || "").length / 26)))} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

export function Ring({ pct, size = 96, label = "매칭도", stroke = 9, bg = "#EEF0F4" }: { pct: number; size?: number; label?: string; stroke?: number; bg?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ width: size, height: size, position: "relative", flexShrink: 0 }} role="img" aria-label={`${label} ${pct}%`}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--p)" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .9s var(--ease)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: Math.round(size / 4.2), fontWeight: 700, color: "var(--p)", letterSpacing: "-0.03em", lineHeight: 1.1 }}>{pct}%</span>
        {size >= 80 && <span style={{ fontSize: 11, color: "var(--text-3)" }}>{label}</span>}
      </div>
    </div>
  );
}

export function SkillBar({ skill, score }: { skill: string; score: number }) {
  const ok = score >= 60;
  return (
    <div className="stack" style={{ ["--gap" as string]: "8px" }}>
      <div className="row between nowrap" style={{ fontSize: 13 }}>
        <b className="ellipsis">{skill}</b>
        <span style={{ color: ok ? "var(--p)" : "var(--warn)", fontWeight: 600, fontSize: 12, flexShrink: 0 }}>{ok ? "충분해요" : "보완 필요"}</span>
      </div>
      <div className="bar"><span style={{ width: `${score}%`, background: ok ? "var(--p)" : "var(--warn)" }} /></div>
    </div>
  );
}

export function Check({ on }: { on: boolean }) {
  return <span className={`check ${on ? "on" : ""}`} aria-hidden="true">{on && <Icon name="check" size={14} color="#fff" stroke={3} />}</span>;
}

export function Typing() {
  return <span className="typing" aria-label="입력 중"><i /><i /><i /></span>;
}

export function Toast({ children }: { children: ReactNode }) {
  return <div className="toast" role="status"><Icon name="check" size={16} color="#34D399" stroke={3} />{children}</div>;
}

export function SecHead({ title, right }: { title: string; right?: ReactNode }) {
  return <div className="sec-head"><h2 className="h-sec">{title}</h2>{right}</div>;
}

export function PhotoCard({ href, src, title, sub, tag, height = 220 }: { href: string; src?: string; title: string; sub: string; tag?: string; height?: number }) {
  return (
    <Link href={href} className="pcard" style={{ height, background: "linear-gradient(150deg,#c9d0ee,#5b6390)" }}>
      {src && <img src={src} alt="" />}
      <div className="pc-body">
        {tag ? <span className="pc-tag">{tag}</span> : <span />}
        <div className="row between" style={{ alignItems: "flex-end", flexWrap: "nowrap" }}>
          <div className="stack" style={{ ["--gap" as string]: "3px", minWidth: 0 }}>
            <b style={{ fontSize: height < 150 ? 13 : 15, lineHeight: 1.3, ...(height < 150 ? { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" } : {}) }}>{title}</b>
            <span style={{ fontSize: height < 150 ? 11 : 12, opacity: 0.85, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</span>
          </div>
          <span className="pc-arrow" style={height < 150 ? { width: 30, height: 30 } : undefined}><Icon name="right" size={16} color="var(--d)" stroke={2.4} /></span>
        </div>
      </div>
    </Link>
  );
}

export function Stat({ icon, value, label, compact }: { icon: string; value: string | number; label: string; compact?: boolean }) {
  return (
    <div className="card" style={{ padding: compact ? 12 : 18, display: "flex", alignItems: "center", gap: compact ? 8 : 14 }}>
      <Icon3D name={icon} size={compact ? 30 : 42} />
      <div className="stack" style={{ ["--gap" as string]: "0px", minWidth: 0 }}>
        <span style={{ fontSize: compact ? 20 : 24, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.3 }}>{value}</span>
        <span className="t-cap muted ellipsis">{label}</span>
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, actions, back, mobileRight, mobileTitle }: {
  title: string; sub?: string; actions?: ReactNode; back?: { href: string; label: string }; mobileRight?: ReactNode; mobileTitle?: string;
}) {
  return (
    <>
      <div className="stack desk-only" style={{ ["--gap" as string]: "10px" }}>
        {back && (
          <Link href={back.href} style={{ fontSize: 13, fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Icon name="back" size={16} /> {back.label}
          </Link>
        )}
        <div className="row between" style={{ alignItems: "flex-end" }}>
          <div className="stack" style={{ ["--gap" as string]: "6px" }}>
            <h1 className="h-page">{title}</h1>
            {sub && <p className="muted" style={{ fontSize: 14 }}>{sub}</p>}
          </div>
          {actions && <div className="row">{actions}</div>}
        </div>
      </div>
      {back ? (
        <div className="mobile-flex mob-head appbar">
          <Link href={back.href} className="iconbtn" aria-label={`${back.label}(으)로 돌아가기`}><Icon name="back" size={20} /></Link>
          <h1 className="mh-title">{mobileTitle ?? title}</h1>
          <span style={{ minWidth: 44, display: "flex", justifyContent: "flex-end" }}>{mobileRight}</span>
        </div>
      ) : (
        <div className="mobile-flex mob-head">
          <div className="stack" style={{ ["--gap" as string]: "2px", paddingTop: 8 }}>
            <h1 className="h-page">{mobileTitle ?? title}</h1>
            {sub && <span className="small muted">{sub}</span>}
          </div>
          <span className="row" style={{ ["--gap" as string]: "8px", flexWrap: "nowrap" }}>{mobileRight}</span>
        </div>
      )}
    </>
  );
}

export function MobileIconLink({ href, icon, label, dot }: { href: string; icon: string; label: string; dot?: boolean }) {
  return (
    <Link href={href} className="iconbtn" aria-label={label}>
      <Icon name={icon} size={20} />
      {dot && <span className="dot" />}
    </Link>
  );
}

export function Soon() {
  return <span className="tag gray" style={{ whiteSpace: "nowrap" }}>출시 예정</span>;
}

export function Empty({ icon, title, sub, action }: { icon: string; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="card center stack" style={{ alignItems: "center", padding: "40px 24px", ["--gap" as string]: "10px" }}>
      <Icon3D name={icon} size={64} />
      <b style={{ fontSize: 15 }}>{title}</b>
      {sub && <span className="muted small">{sub}</span>}
      {action}
    </div>
  );
}

export function won(n: number) {
  return `${n.toLocaleString("ko-KR")}원`;
}

export function dateKo(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}
