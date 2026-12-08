"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, PageHeader, PhotoCard, Ring, Stat } from "@/components/ui";
import { CATEGORIES } from "@/lib/types";

const CAT_ICON: Record<string, string> = { 프로젝트: "folder", 성과: "chart", "교육·자격": "cap", 리더십: "users", 수상: "award" };

export default function HomePage() {
  const { data } = useStore();
  const { records, portfolios, profile } = data;
  const lastPf = portfolios[0];
  const thisWeek = records.filter((r) => Date.now() - new Date(r.createdAt).getTime() < 7 * 864e5).length;

  return (
    <>
      <PageHeader
        title={`안녕하세요, ${profile.name.slice(-2)}님`}
        sub={`이번 주 기록 ${thisWeek}개 · 누적 ${records.length}개`}
        actions={<Link href="/record" className="btn btn-primary"><Icon name="plus" size={18} color="#fff" />이번 주 기록하기</Link>}
      />

      <div className="row" style={{ ["--gap" as string]: "10px", justifyContent: "space-between", flexWrap: "nowrap", overflowX: "auto" }}>
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/records?cat=${encodeURIComponent(c)}`} style={{ textDecoration: "none", color: "#374151", fontSize: 13, fontWeight: 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, minWidth: 64 }}>
            <span style={{ width: 60, height: 60, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px -10px rgba(30,27,75,.35)" }}>
              <Icon3D name={CAT_ICON[c]} size={38} />
            </span>
            {c}
          </Link>
        ))}
      </div>

      <div className="cols">
        <div className="main-col">
          <Link href="/match" style={{ position: "relative", display: "block", height: 190, borderRadius: 24, overflow: "hidden", textDecoration: "none", boxShadow: "0 18px 34px -22px rgba(30,27,75,.7)" }}>
            <img src="/photos/banner.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, rgba(49,40,180,.96) 0%, rgba(79,70,229,.82) 50%, rgba(79,70,229,.05) 100%)" }} />
            <div style={{ position: "absolute", inset: 0, padding: "26px 28px", color: "#fff", display: "flex", flexDirection: "column", gap: 8, justifyContent: "center" }}>
              <b style={{ fontSize: 22 }}>공고 하나로 포트폴리오 완성</b>
              <span style={{ fontSize: 14, opacity: 0.88 }}>링크만 붙여넣으면 내 기록으로 맞춤 포트폴리오를 만들어요</span>
              <span className="btn sm" style={{ alignSelf: "flex-start", background: "#fff", color: "var(--p)", borderRadius: 999, marginTop: 6 }}>공고 붙여넣기</span>
            </div>
          </Link>

          <div className="grid" style={{ ["--min" as string]: "150px" }}>
            <Stat icon="doc" value={records.length} label="누적 기록" />
            <Stat icon="folder" value={records.filter((r) => r.category === "프로젝트").length} label="프로젝트" />
            <Stat icon="chart" value={records.filter((r) => /\d/.test(r.result)).length} label="수치 성과" />
            <Stat icon="award" value={portfolios.length} label="포트폴리오" />
          </div>

          <div className="row between">
            <h2 className="h-sec">최근 기록</h2>
            <Link href="/records" style={{ fontSize: 14, fontWeight: 700, textDecoration: "none" }}>전체 보기</Link>
          </div>
          <div className="grid" style={{ ["--min" as string]: "200px" }}>
            {records.slice(0, 3).map((r) => (
              <PhotoCard key={r.id} href={`/records/${r.id}`} src={r.photo} title={r.title} sub={r.result || r.period} tag={r.category} />
            ))}
          </div>
        </div>

        <div className="side-col">
          <section className="card stack">
            <div className="row between"><h2 className="h-sec">최근 공고 매칭</h2><Link href="/match" className="small" style={{ fontWeight: 700, textDecoration: "none" }}>새 공고</Link></div>
            {lastPf ? (
              <>
                <div className="row" style={{ ["--gap" as string]: "16px", flexWrap: "nowrap" }}>
                  <Ring pct={lastPf.matchScore} />
                  <div className="stack" style={{ ["--gap" as string]: "4px" }}>
                    <span className="small muted">{lastPf.company || "회사명 미확인"}</span>
                    <b style={{ fontSize: 17 }}>{lastPf.position}</b>
                    {lastPf.gaps[0] && <span className="small" style={{ color: "#D97706", fontWeight: 700 }}>{lastPf.gaps[0]} 보완 필요</span>}
                  </div>
                </div>
                <Link href={`/portfolios/${lastPf.id}`} className="btn btn-light sm">포트폴리오 보기</Link>
              </>
            ) : (
              <div className="stack" style={{ alignItems: "flex-start" }}>
                <div className="row" style={{ flexWrap: "nowrap" }}><Icon3D name="target" size={44} /><span className="muted small">아직 분석한 공고가 없어요. 지원할 공고를 넣어보세요.</span></div>
                <Link href="/match" className="btn btn-light sm">공고 분석하기</Link>
              </div>
            )}
          </section>
          <section className="card stack" style={{ ["--gap" as string]: "4px" }}>
            <h2 className="h-sec" style={{ marginBottom: 8 }}>이번 주 할 일</h2>
            {[
              { t: "이번 주 기록 1개 남기기", s: "질문 5개면 끝나요", href: "/record", done: thisWeek > 0 },
              { t: "성과에 숫자 넣기", s: "수치가 있으면 매칭도가 올라가요", href: "/records", done: false },
              { t: "포트폴리오 만들기", s: "공고 링크만 있으면 돼요", href: "/match", done: portfolios.length > 0 },
            ].map((x) => (
              <Link key={x.t} href={x.href} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "12px 0", borderTop: "1px solid #F1F2F6", flexWrap: "nowrap" }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${x.done ? "#10B981" : "#D1D5DB"}`, background: x.done ? "#10B981" : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {x.done && <Icon name="check" size={12} color="#fff" stroke={3} />}
                </span>
                <span className="grow stack" style={{ ["--gap" as string]: "2px" }}>
                  <b style={{ fontSize: 14, textDecoration: x.done ? "line-through" : "none", color: x.done ? "#9CA3AF" : undefined }}>{x.t}</b>
                  <span className="small muted">{x.s}</span>
                </span>
                <Icon name="right" size={16} color="#C4C7D4" />
              </Link>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
