"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Avatar, Icon, Icon3D, PageHeader, PhotoCard, Ring, Stat } from "@/components/ui";
import { CATEGORIES } from "@/lib/types";

const CAT_ICON: Record<string, string> = { 프로젝트: "folder", 성과: "chart", "교육·자격": "cap", 리더십: "users", 수상: "award" };

export default function HomePage() {
  const { data } = useStore();
  const { records, portfolios, profile } = data;
  const lastPf = portfolios[0];
  const thisWeek = records.filter((r) => Date.now() - new Date(r.createdAt).getTime() < 7 * 864e5).length;

  const unread = data.notices.some((n) => n.unread);
  const recent = records.slice(0, 3);

  const mobile = (
    <div className="mobile-block">
      <div className="stack" style={{ ["--gap" as string]: "20px" }}>
        <div className="row between" style={{ flexWrap: "nowrap" }}>
          <Link href="/profile" className="row" style={{ textDecoration: "none", color: "var(--d)", flexWrap: "nowrap" }}>
            <Avatar name={profile.name} size={46} />
            <span className="stack" style={{ ["--gap" as string]: "2px" }}><span className="small muted">안녕하세요</span><b style={{ fontSize: 18 }}>{profile.name}님</b></span>
          </Link>
          <Link href="/notifications" className="iconbtn" aria-label="알림" style={{ width: 46, height: 46 }}><Icon name="bell" size={20} />{unread && <span className="dot" />}</Link>
        </div>
        <div className="row" style={{ flexWrap: "nowrap", ["--gap" as string]: "10px" }}>
          <Link href="/search" className="grow row" style={{ height: 52, borderRadius: 14, background: "#EBEDF3", padding: "0 16px", textDecoration: "none", color: "#9CA3AF", fontSize: 14, flexWrap: "nowrap" }}>
            <Icon name="search" size={18} color="#9CA3AF" />기록, 프로젝트, 성과 검색
          </Link>
          <Link href="/filter" aria-label="필터" style={{ width: 52, height: 52, borderRadius: 14, background: "var(--p)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon name="filter" size={22} color="#fff" /></Link>
        </div>
        <div className="row between" style={{ flexWrap: "nowrap", ["--gap" as string]: "6px" }}>
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/records?cat=${encodeURIComponent(c)}`} style={{ textDecoration: "none", color: "#374151", fontSize: 12, fontWeight: 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <span style={{ width: 58, height: 58, borderRadius: 18, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px -10px rgba(30,27,75,.35)" }}><Icon3D name={CAT_ICON[c]} size={38} /></span>
              {c}
            </Link>
          ))}
        </div>
        <Link href="/match" style={{ position: "relative", display: "block", height: 164, borderRadius: 24, overflow: "hidden", textDecoration: "none", boxShadow: "0 16px 30px -18px rgba(30,27,75,.6)" }}>
          <img src="/photos/banner.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(100deg, rgba(49,40,180,.95) 0%, rgba(79,70,229,.82) 52%, rgba(79,70,229,.1) 100%)" }} />
          <div className="stack" style={{ position: "absolute", inset: 0, padding: "20px 22px", color: "#fff", ["--gap" as string]: "6px" }}>
            <b style={{ fontSize: 18 }}>공고 하나로 포트폴리오 완성</b>
            <span style={{ fontSize: 12, opacity: 0.88, lineHeight: 1.5 }}>링크만 붙여넣으면<br />맞춤 포트폴리오를 만들어요</span>
            <span style={{ alignSelf: "flex-start", marginTop: 8, height: 36, borderRadius: 999, background: "#fff", color: "var(--p)", padding: "0 16px", display: "flex", alignItems: "center", fontSize: 13, fontWeight: 800 }}>공고 붙여넣기</span>
          </div>
        </Link>
        <div className="row between"><h2 className="h-sec">최근 기록</h2><Link href="/records" style={{ fontSize: 14, fontWeight: 700, textDecoration: "none" }}>전체 보기</Link></div>
        {recent.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 10 }}>
            <PhotoCard href={`/records/${recent[0].id}`} src={recent[0].photo} title={recent[0].title} sub={recent[0].result} tag={recent[0].category} height={236} />
            <div className="stack" style={{ ["--gap" as string]: "10px" }}>
              {recent.slice(1, 3).map((r) => <PhotoCard key={r.id} href={`/records/${r.id}`} src={r.photo} title={r.title} sub={r.result} height={113} />)}
            </div>
          </div>
        )}
      </div>
      <Link href="/record" className="fab"><Icon name="plus" size={18} color="#fff" stroke={2.6} />이번 주 기록하기</Link>
    </div>
  );

  return (
    <>
      {mobile}
      <div className="desk-only stack" style={{ ["--gap" as string]: "24px" }}>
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
      </div>
    </>
  );
}
