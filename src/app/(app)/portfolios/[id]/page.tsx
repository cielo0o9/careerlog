"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { useStore, canExport } from "@/lib/store";
import type { CareerRecord, Portfolio, Profile } from "@/lib/types";
import { Avatar, Chip, Empty, Icon, Icon3D, PageHeader, SecHead, Soon, won } from "@/components/ui";
import { PRICES } from "@/lib/types";

const TEMPLATES: Portfolio["template"][] = ["케이스 스터디", "심플", "원페이지"];
const TILE = ["#E0E7FF", "#CFFAFE", "#FEF3C7"];

type DocProps = { p: Portfolio; recs: CareerRecord[]; profile: Profile; set: (patch: Partial<Portfolio>) => void };

function Editable({ value, onSave, style, as = "div" }: { value: string; onSave: (v: string) => void; style: CSSProperties; as?: "div" | "p" }) {
  const Tag = as;
  return (
    <Tag suppressContentEditableWarning contentEditable onBlur={(e) => onSave(e.currentTarget.textContent || "")}
      style={{ outline: "none", borderRadius: 6, ...style }} className="editable">{value}</Tag>
  );
}

function Par({ r }: { r: CareerRecord }) {
  return (
    <div className="stack" style={{ ["--gap" as string]: "4px", fontSize: 14, lineHeight: 1.65 }}>
      {([["문제", r.problem], ["행동", r.action], ["성과", r.result]] as const).map(([k, v]) => v && (
        <div key={k} className="row nowrap" style={{ alignItems: "flex-start", ["--gap" as string]: "10px" }}>
          <b style={{ color: "var(--p)", flexShrink: 0, width: 26 }}>{k}</b><span className="sub">{v}</span>
        </div>
      ))}
    </div>
  );
}

/* 템플릿 1: 케이스 스터디 — 사진 중심, 프로젝트를 사례로 */
function CaseStudy({ p, recs, profile, set }: DocProps) {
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
          <b style={{ fontSize: 22, letterSpacing: "-0.03em" }}>{profile.name}</b>
          <span className="t-sm muted">{profile.title} · {profile.years}</span>
        </div>
        <div className="stack" style={{ ["--gap" as string]: "6px" }}>
          <Editable value={p.headline} onSave={(v) => set({ headline: v })} style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.45 }} />
          <Editable as="p" value={p.summary} onSave={(v) => set({ summary: v })} style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-2)" }} />
        </div>
        {p.keyMetrics.length > 0 && (
          <div className="stack" style={{ ["--gap" as string]: "8px" }}>
            <span className="label">핵심 성과</span>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, p.keyMetrics.length)}, minmax(0,1fr))`, gap: 8 }}>
              {p.keyMetrics.map((m, i) => (
                <div key={i} style={{ borderRadius: 14, background: TILE[i % 3], padding: "12px 12px 14px" }}>
                  <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.03em" }}>{m.value}</div>
                  <div className="t-cap" style={{ color: "var(--text-2)" }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="stack" style={{ ["--gap" as string]: "10px" }}>
          <span className="label">대표 프로젝트</span>
          {recs.map((r) => (
            <div key={r.id} style={{ background: "var(--bg)", borderRadius: 16, padding: 14 }} className="stack">
              <div className="row nowrap" style={{ ["--gap" as string]: "12px" }}>
                {r.photo ? <img src={r.photo} alt="" className="thumb" style={{ width: 56, height: 56 }} /> : <span className="thumb" style={{ width: 56, height: 56, background: "#fff" }}><Icon3D name="folder" size={30} /></span>}
                <div className="stack grow" style={{ ["--gap" as string]: "2px" }}>
                  <b style={{ fontSize: 15 }}>{r.title}</b>
                  <span className="t-cap muted">{r.period}{r.role ? ` · ${r.role}` : ""}</span>
                </div>
              </div>
              <Par r={r} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* 템플릿 2: 심플 — 글 중심, 이력서처럼 */
function Simple({ p, recs, profile, set }: DocProps) {
  return (
    <div className="stack" style={{ padding: "30px 24px 30px", ["--gap" as string]: "22px" }}>
      <div className="stack" style={{ ["--gap" as string]: "4px", borderBottom: "2px solid var(--d)", paddingBottom: 16 }}>
        <b style={{ fontSize: 28, letterSpacing: "-0.04em" }}>{profile.name}</b>
        <span className="t-sm sub">{profile.title} · {profile.years}{profile.email ? ` · ${profile.email}` : ""}</span>
      </div>
      <div className="stack" style={{ ["--gap" as string]: "6px" }}>
        <Editable value={p.headline} onSave={(v) => set({ headline: v })} style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.45 }} />
        <Editable as="p" value={p.summary} onSave={(v) => set({ summary: v })} style={{ fontSize: 14, lineHeight: 1.75, color: "var(--text-2)" }} />
      </div>
      {p.keyMetrics.length > 0 && (
        <div className="row" style={{ ["--gap" as string]: "0px", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
          {p.keyMetrics.map((m, i) => (
            <div key={i} className="grow" style={{ padding: "12px 0", borderLeft: i ? "1px solid var(--line)" : 0, paddingLeft: i ? 14 : 0 }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: "var(--p)" }}>{m.value}</div>
              <div className="t-cap muted">{m.label}</div>
            </div>
          ))}
        </div>
      )}
      <div className="stack" style={{ ["--gap" as string]: "18px" }}>
        <b style={{ fontSize: 13, letterSpacing: "0.08em", color: "var(--text-3)" }}>EXPERIENCE</b>
        {recs.map((r) => (
          <div key={r.id} className="stack" style={{ ["--gap" as string]: "6px" }}>
            <div className="row between nowrap" style={{ alignItems: "baseline" }}>
              <b style={{ fontSize: 16 }}>{r.title}</b>
              <span className="t-cap muted" style={{ flexShrink: 0 }}>{r.period}</span>
            </div>
            {r.role && <span className="t-cap sub">{r.role}</span>}
            <Par r={r} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 템플릿 3: 원페이지 — 한 장 요약, 두 단 */
function OnePage({ p, recs, profile, set }: DocProps) {
  return (
    <>
      <div style={{ background: "var(--d)", color: "#fff", padding: "24px 22px" }} className="stack">
        <div className="row nowrap" style={{ ["--gap" as string]: "12px" }}>
          <Avatar name={profile.name} size={48} />
          <div className="stack" style={{ ["--gap" as string]: "0px" }}>
            <b style={{ fontSize: 20 }}>{profile.name}</b>
            <span className="t-cap" style={{ opacity: 0.75 }}>{profile.title} · {profile.years}</span>
          </div>
        </div>
        <Editable value={p.headline} onSave={(v) => set({ headline: v })} style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.45 }} />
      </div>
      <div className="onepage-grid" style={{ padding: "20px 22px 24px" }}>
        <div className="stack" style={{ ["--gap" as string]: "16px" }}>
          <Editable as="p" value={p.summary} onSave={(v) => set({ summary: v })} style={{ fontSize: 13, lineHeight: 1.7, color: "var(--text-2)" }} />
          {p.keyMetrics.map((m, i) => (
            <div key={i} className="row nowrap" style={{ ["--gap" as string]: "10px" }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: "var(--p)", minWidth: 64 }}>{m.value}</span>
              <span className="t-cap sub">{m.label}</span>
            </div>
          ))}
          <div className="row" style={{ ["--gap" as string]: "6px" }}>{p.skills.map((s) => <span key={s.skill} className="tag gray">{s.skill}</span>)}</div>
        </div>
        <div className="stack" style={{ ["--gap" as string]: "14px" }}>
          {recs.map((r) => (
            <div key={r.id} className="stack" style={{ ["--gap" as string]: "4px", borderLeft: "3px solid var(--p)", paddingLeft: 12 }}>
              <b style={{ fontSize: 14 }}>{r.title}</b>
              <span className="t-cap muted">{r.period}</span>
              <span className="t-sm sub">{r.result || r.action}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, ready, upsertPortfolio } = useStore();
  const p = data.portfolios.find((x) => x.id === id);
  if (!ready) return null;
  if (!p) return <Empty icon="doc" title="포트폴리오를 찾을 수 없어요" action={<Link href="/portfolios" className="btn btn-light sm">내 포트폴리오</Link>} />;

  const recs = data.records.filter((r) => p.selectedRecordIds.includes(r.id));
  const exportable = canExport(p, data.credits);
  const set = (patch: Partial<Portfolio>) => upsertPortfolio({ ...p, ...patch });
  const Doc = { "케이스 스터디": CaseStudy, 심플: Simple, 원페이지: OnePage }[p.template] ?? CaseStudy;

  function exportPdf() {
    if (!exportable) { router.push(`/pay/${p!.id}`); return; }
    if (!p!.paid) upsertPortfolio({ ...p!, paid: true }); // 남은 이용권 1개 사용
    setTimeout(() => window.print(), 50);
  }
  function share() {
    router.push(exportable ? `/share/${p!.id}` : `/pay/${p!.id}`);
  }
  const status = p.paid ? "결제 완료 · PDF와 링크를 쓸 수 있어요" : data.credits > 0 ? `남은 이용권 ${data.credits}건으로 바로 내보낼 수 있어요` : `미리보기와 수정은 무료, 내보낼 때 ${won(PRICES.single)}`;

  return (
    <>
      <div className="no-print">
        <PageHeader title="포트폴리오 미리보기" mobileTitle="미리보기" sub="문장을 눌러 바로 고칠 수 있어요" back={{ href: "/portfolios", label: "내 포트폴리오" }}
          mobileRight={<button className="iconbtn" aria-label="공유" onClick={share}><Icon name="share" size={18} /></button>} />
      </div>
      <div className="hscroll mobile-flex no-print">
        {TEMPLATES.map((t) => <Chip key={t} on={p.template === t} onClick={() => set({ template: t })}>{t}</Chip>)}
      </div>
      <div className="cols">
        <div className="main-col" style={{ gap: 12 }}>
          <article key={p.template} className="card flush print-doc rise" style={{ boxShadow: "var(--sh-2)", maxWidth: 720, width: "100%", margin: "0 auto" }}>
            <Doc p={p} recs={recs} profile={data.profile} set={set} />
          </article>
          <span className="t-cap muted center mobile-block no-print">{status}</span>
        </div>

        <aside className="side-col no-print">
          <section className="card stack desk-only">
            <SecHead title="템플릿" />
            <div className="row" style={{ ["--gap" as string]: "8px" }}>
              {TEMPLATES.map((t) => <Chip small key={t} on={p.template === t} onClick={() => set({ template: t })}>{t}</Chip>)}
            </div>
            <span className="t-sm muted">문장을 눌러 바로 고칠 수 있어요. 고친 내용은 자동 저장돼요.</span>
          </section>
          <section className="card row nowrap desk-only">
            <Icon3D name="lock" size={34} />
            <div className="grow stack" style={{ ["--gap" as string]: "2px" }}><b>민감 정보 자동 가림</b><span className="t-sm muted">회사 기밀 수치를 가려요</span></div>
            <Soon />
          </section>
          <section className="card stack desk-only">
            <div className="row between"><span className="sub">포트폴리오 1건</span><b>{p.paid ? "결제 완료" : won(PRICES.single)}</b></div>
            <span className="t-sm muted">{status}</span>
          </section>
          <div className="mob-bottom">
            <div className="cta-row">
              <button className="btn btn-secondary md" style={{ flex: "0 0 38%" }} onClick={exportPdf}>PDF 저장</button>
              <button className="btn btn-primary md grow" onClick={share}><Icon name="link" size={18} color="#fff" />{exportable ? "링크로 공유" : "결제하고 공유"}</button>
            </div>
          </div>
          <Link href="/match" className="btn btn-secondary sm desk-only">공고 다시 고르기</Link>
        </aside>
      </div>
    </>
  );
}
