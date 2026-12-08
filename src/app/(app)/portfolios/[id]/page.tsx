"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore, canExport } from "@/lib/store";
import type { Portfolio } from "@/lib/types";
import { Avatar, Chip, Empty, Icon, Icon3D, PageHeader, Soon, won } from "@/components/ui";
import { PRICES } from "@/lib/types";

const TEMPLATES: Portfolio["template"][] = ["케이스 스터디", "심플", "원페이지"];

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

  function exportPdf() {
    if (!exportable) { router.push(`/pay/${p!.id}`); return; }
    if (!p!.paid) {
      // 남은 이용권 1개 사용
      upsertPortfolio({ ...p!, paid: true });
    }
    setTimeout(() => window.print(), 50);
  }

  return (
    <>
      <div className="no-print">
        <PageHeader title="포트폴리오 미리보기" mobileTitle="미리보기" sub="문장을 눌러 바로 고칠 수 있어요" back={{ href: "/portfolios", label: "내 포트폴리오" }} mobileRight={<button className="iconbtn" aria-label="내보내기" onClick={exportPdf}><Icon name="share" size={18} /></button>} />
      </div>
      <div className="cols">
        <article className="card flush main-col print-doc" style={{ boxShadow: "0 30px 60px -40px rgba(30,27,75,.5)", gap: 0 }}>
          {p.cover && <img src={p.cover} alt="" style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />}
          <div className="stack" style={{ padding: "28px 34px 34px", ["--gap" as string]: "18px" }}>
            <div className="row" style={{ ["--gap" as string]: "14px", flexWrap: "nowrap" }}>
              <Avatar name={data.profile.name} size={64} />
              <div className="stack" style={{ ["--gap" as string]: "2px" }}>
                <b style={{ fontSize: 24 }}>{data.profile.name}</b>
                <span className="muted">{data.profile.title} · {data.profile.years}</span>
              </div>
            </div>
            <div>
              <div suppressContentEditableWarning contentEditable onBlur={(e) => set({ headline: e.currentTarget.textContent || "" })} style={{ fontSize: 18, fontWeight: 800, outline: "none" }}>{p.headline}</div>
              <p suppressContentEditableWarning contentEditable onBlur={(e) => set({ summary: e.currentTarget.textContent || "" })} style={{ fontSize: 15, lineHeight: 1.75, color: "#374151", marginTop: 8, outline: "none" }}>{p.summary}</p>
            </div>
            {p.keyMetrics.length > 0 && (
              <>
                <span className="label">핵심 성과</span>
                <div className="row" style={{ ["--gap" as string]: "10px" }}>
                  {p.keyMetrics.map((m, i) => (
                    <div key={i} style={{ flex: "1 1 120px", borderRadius: 14, background: ["#E0E7FF", "#CFFAFE", "#FEF3C7"][i % 3], padding: 14 }}>
                      <div style={{ fontSize: 22, fontWeight: 800 }}>{m.value}</div>
                      <div className="small" style={{ color: "#4B5563" }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
            <span className="label">대표 프로젝트</span>
            <div className="divided">
              {recs.map((r) => (
                <div key={r.id} className="row" style={{ padding: "16px 0", alignItems: "flex-start", ["--gap" as string]: "18px" }}>
                  {r.photo && <img src={r.photo} alt="" style={{ width: 160, height: 110, objectFit: "cover", borderRadius: 12 }} />}
                  <div className="stack grow" style={{ ["--gap" as string]: "6px", minWidth: 220 }}>
                    <b style={{ fontSize: 17 }}>{r.title}</b>
                    <span className="small muted">{r.period} · {r.role}</span>
                    <span style={{ fontSize: 14, lineHeight: 1.7, color: "#4B5563" }}>
                      <b style={{ color: "var(--p)" }}>문제</b> {r.problem}<br />
                      <b style={{ color: "var(--p)" }}>행동</b> {r.action}<br />
                      <b style={{ color: "var(--p)" }}>성과</b> {r.result}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <aside className="side-col no-print">
          <section className="card stack">
            <h2 className="h-sec">템플릿</h2>
            <div className="row" style={{ ["--gap" as string]: "8px" }}>
              {TEMPLATES.map((t) => <Chip small key={t} on={p.template === t} onClick={() => set({ template: t })}>{t}</Chip>)}
            </div>
            <span className="small muted">템플릿별 디자인은 다음 업데이트에서 추가돼요.</span>
          </section>
          <section className="card row" style={{ flexWrap: "nowrap" }}>
            <Icon3D name="lock" size={34} />
            <div className="grow stack" style={{ ["--gap" as string]: "2px" }}><b>민감 정보 자동 가림</b><span className="small muted">회사 기밀 수치를 가려요</span></div>
            <Soon />
          </section>
          <section className="card stack">
            <div className="row between"><span>포트폴리오 1건</span><b>{p.paid ? "결제 완료" : won(PRICES.single)}</b></div>
            <span className="small muted">{p.paid ? "PDF로 저장하거나 링크로 공유할 수 있어요." : data.credits > 0 ? `남은 이용권 ${data.credits}건으로 바로 내보낼 수 있어요.` : "미리보기와 수정은 무료, 내보낼 때 결제해요."}</span>
            <button className="btn btn-primary block" onClick={exportPdf}><Icon name="share" size={18} color="#fff" />{exportable ? "PDF로 저장" : "결제하고 내보내기"}</button>
            <Link href="/match" className="btn btn-secondary block">공고 다시 고르기</Link>
          </section>
        </aside>
      </div>
    </>
  );
}
