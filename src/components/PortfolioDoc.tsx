"use client";

/**
 * 포트폴리오 문서 (템플릿 3종)
 * 미리보기·공개 페이지·PDF가 모두 이 컴포넌트를 써요.
 * set 을 넘기면 문장을 눌러 고칠 수 있고, 안 넘기면 읽기 전용이에요.
 */
import type { CSSProperties } from "react";
import type { CareerRecord, Portfolio, Profile } from "@/lib/types";
import { redact } from "@/lib/redact";
import { Avatar, Icon3D } from "@/components/ui";

const TILE = ["#F0F1FF", "#EAF8FB", "#FDF6E7"];

type DocProps = { p: Portfolio; recs: CareerRecord[]; profile: Profile; set?: (patch: Partial<Portfolio>) => void };

function Editable({ value, onSave, style, as = "div" }: { value: string; onSave?: (v: string) => void; style: CSSProperties; as?: "div" | "p" }) {
  const Tag = as;
  if (!onSave) return <Tag style={style}>{value}</Tag>;
  return (
    <Tag suppressContentEditableWarning contentEditable onBlur={(e) => onSave(e.currentTarget.textContent || "")}
      style={{ outline: "none", borderRadius: 6, ...style }} className="editable">{value}</Tag>
  );
}

function Par({ r, x }: { r: CareerRecord; x: (s: string) => string }) {
  return (
    <div className="stack" style={{ ["--gap" as string]: "4px", fontSize: 13, lineHeight: 1.65 }}>
      {([["문제", x(r.problem)], ["행동", x(r.action)], ["성과", x(r.result)]] as const).map(([k, v]) => v && (
        <div key={k} className="row nowrap" style={{ alignItems: "flex-start", ["--gap" as string]: "10px" }}>
          <b style={{ color: "var(--p)", flexShrink: 0, width: 26 }}>{k}</b><span className="sub">{v}</span>
        </div>
      ))}
    </div>
  );
}

/* 템플릿 1: 케이스 스터디 — 사진 중심, 프로젝트를 사례로 */
function CaseStudy({ p, recs, profile, set }: DocProps) {
  const x = (s: string) => redact(s, p.redact);
  const edit = p.redact?.on ? undefined : set;
  return (
    <>
      <div style={{ height: 120, position: "relative", background: "linear-gradient(135deg,#4F46E5,#1E1B4B)" }}>
        {p.cover && <img src={p.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
      </div>
      <div className="stack" style={{ padding: "0 22px 26px", ["--gap" as string]: "18px" }}>
        <div style={{ marginTop: -34, border: "4px solid #fff", borderRadius: "50%", alignSelf: "flex-start", boxShadow: "var(--sh-1)", position: "relative", zIndex: 1, background: "#fff" }}>
          <Avatar name={profile.name} size={64} />
        </div>
        <div className="stack" style={{ ["--gap" as string]: "2px", marginTop: -8 }}>
          <b style={{ fontSize: 18, letterSpacing: "-0.03em" }}>{profile.name}</b>
          <span className="t-sm muted">{profile.title} · {profile.years}</span>
        </div>
        <div className="stack" style={{ ["--gap" as string]: "6px" }}>
          <Editable value={x(p.headline)} onSave={edit && ((v) => edit({ headline: v }))} style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.45 }} />
          <Editable as="p" value={x(p.summary)} onSave={edit && ((v) => edit({ summary: v }))} style={{ fontSize: 13, lineHeight: 1.75, color: "var(--text-2)" }} />
        </div>
        {p.keyMetrics.length > 0 && (
          <div className="stack" style={{ ["--gap" as string]: "8px" }}>
            <span className="label">핵심 성과</span>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, p.keyMetrics.length)}, minmax(0,1fr))`, gap: 8 }}>
              {p.keyMetrics.map((m, i) => (
                <div key={i} style={{ borderRadius: 14, background: TILE[i % 3], padding: "12px 12px 14px" }}>
                  <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.03em" }}>{x(m.value)}</div>
                  <div className="t-cap" style={{ color: "var(--text-2)" }}>{x(m.label)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="stack" style={{ ["--gap" as string]: "10px" }}>
          <span className="label">대표 프로젝트</span>
          {recs.map((r) => (
            <div key={r.id} style={{ background: "var(--bg)", borderRadius: 16, padding: 14 }} className="stack pdoc-block">
              <div className="row nowrap" style={{ ["--gap" as string]: "12px" }}>
                {r.photo ? <img src={r.photo} alt="" className="thumb" style={{ width: 56, height: 56 }} /> : <span className="thumb" style={{ width: 56, height: 56, background: "#fff" }}><Icon3D name="folder" size={30} /></span>}
                <div className="stack grow" style={{ ["--gap" as string]: "2px" }}>
                  <b style={{ fontSize: 14 }}>{x(r.title)}</b>
                  <span className="t-cap muted">{r.period}{r.role ? ` · ${r.role}` : ""}</span>
                </div>
              </div>
              <Par r={r} x={x} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* 템플릿 2: 심플 — 글 중심, 이력서처럼 */
function Simple({ p, recs, profile, set }: DocProps) {
  const x = (s: string) => redact(s, p.redact);
  const edit = p.redact?.on ? undefined : set;
  return (
    <div className="stack" style={{ padding: "30px 24px 30px", ["--gap" as string]: "22px" }}>
      <div className="stack" style={{ ["--gap" as string]: "4px", borderBottom: "2px solid var(--d)", paddingBottom: 16 }}>
        <b style={{ fontSize: 22, letterSpacing: "-0.04em" }}>{profile.name}</b>
        <span className="t-sm sub">{profile.title} · {profile.years}{profile.email ? ` · ${x(profile.email)}` : ""}</span>
      </div>
      <div className="stack" style={{ ["--gap" as string]: "6px" }}>
        <Editable value={x(p.headline)} onSave={edit && ((v) => edit({ headline: v }))} style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.45 }} />
        <Editable as="p" value={x(p.summary)} onSave={edit && ((v) => edit({ summary: v }))} style={{ fontSize: 13, lineHeight: 1.75, color: "var(--text-2)" }} />
      </div>
      {p.keyMetrics.length > 0 && (
        <div className="row" style={{ ["--gap" as string]: "0px", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          {p.keyMetrics.map((m, i) => (
            <div key={i} className="grow" style={{ padding: "12px 0", borderLeft: i ? "1px solid var(--line)" : 0, paddingLeft: i ? 14 : 0 }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: "var(--p)" }}>{x(m.value)}</div>
              <div className="t-cap muted">{x(m.label)}</div>
            </div>
          ))}
        </div>
      )}
      <div className="stack" style={{ ["--gap" as string]: "18px" }}>
        <b style={{ fontSize: 12, letterSpacing: "0.08em", color: "var(--text-3)" }}>EXPERIENCE</b>
        {recs.map((r) => (
          <div key={r.id} className="stack pdoc-block" style={{ ["--gap" as string]: "6px" }}>
            <div className="row between nowrap" style={{ alignItems: "baseline" }}>
              <b style={{ fontSize: 14 }}>{x(r.title)}</b>
              <span className="t-cap muted" style={{ flexShrink: 0 }}>{r.period}</span>
            </div>
            {r.role && <span className="t-cap sub">{r.role}</span>}
            <Par r={r} x={x} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 템플릿 3: 원페이지 — 한 장 요약, 두 단 */
function OnePage({ p, recs, profile, set }: DocProps) {
  const x = (s: string) => redact(s, p.redact);
  const edit = p.redact?.on ? undefined : set;
  return (
    <>
      <div style={{ background: "var(--d)", color: "#fff", padding: "24px 22px" }} className="stack">
        <div className="row nowrap" style={{ ["--gap" as string]: "12px" }}>
          <Avatar name={profile.name} size={48} />
          <div className="stack" style={{ ["--gap" as string]: "0px" }}>
            <b style={{ fontSize: 17 }}>{profile.name}</b>
            <span className="t-cap" style={{ opacity: 0.75 }}>{profile.title} · {profile.years}</span>
          </div>
        </div>
        <Editable value={x(p.headline)} onSave={edit && ((v) => edit({ headline: v }))} style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.45 }} />
      </div>
      <div className="onepage-grid" style={{ padding: "20px 22px 24px" }}>
        <div className="stack" style={{ ["--gap" as string]: "16px" }}>
          <Editable as="p" value={x(p.summary)} onSave={edit && ((v) => edit({ summary: v }))} style={{ fontSize: 12, lineHeight: 1.7, color: "var(--text-2)" }} />
          {p.keyMetrics.map((m, i) => (
            <div key={i} className="row nowrap" style={{ ["--gap" as string]: "10px" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "var(--p)", minWidth: 64 }}>{x(m.value)}</span>
              <span className="t-cap sub">{x(m.label)}</span>
            </div>
          ))}
          <div className="row" style={{ ["--gap" as string]: "6px" }}>{p.skills.map((s) => <span key={s.skill} className="tag gray">{s.skill}</span>)}</div>
        </div>
        <div className="stack" style={{ ["--gap" as string]: "14px" }}>
          {recs.map((r) => (
            <div key={r.id} className="stack pdoc-block" style={{ ["--gap" as string]: "4px", borderLeft: "3px solid var(--p)", paddingLeft: 12 }}>
              <b style={{ fontSize: 13 }}>{r.title}</b>
              <span className="t-cap muted">{r.period}</span>
              <span className="t-sm sub">{x(r.result || r.action)}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}


export function PortfolioDoc(props: DocProps) {
  const Doc = { "케이스 스터디": CaseStudy, 심플: Simple, 원페이지: OnePage }[props.p.template] ?? CaseStudy;
  return <Doc {...props} />;
}
