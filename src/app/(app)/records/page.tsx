"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/types";
import { Chip, Empty, Icon, Icon3D, MobileIconLink, PageHeader, Stat } from "@/components/ui";

const CAT_ICON: Record<string, string> = { 프로젝트: "folder", 성과: "chart", "교육·자격": "cap", 리더십: "users", 수상: "award" };

function RecordsInner() {
  const params = useSearchParams();
  const initial = (params.get("cat") as Category | null) ?? null;
  const [cat, setCat] = useState<Category | null>(initial);
  const { data } = useStore();
  const list = data.records.filter((r) => !cat || r.category === cat).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // 월별로 묶기 (기록 시안처럼 "2026년 12월")
  const groups: [string, typeof list][] = [];
  for (const r of list) {
    const d = new Date(r.createdAt);
    const key = `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
    const g = groups.find(([k]) => k === key);
    if (g) g[1].push(r); else groups.push([key, [r]]);
  }

  return (
    <>
      <PageHeader title="내 기록" sub={`쌓인 경험 ${data.records.length}개`} mobileRight={<><MobileIconLink href="/search" icon="search" label="검색" /><MobileIconLink href="/record" icon="plus" label="새 기록" /></>}
        actions={<><Link href="/onboarding/import" className="btn btn-secondary sm">이력서 가져오기</Link><Link href="/record" className="btn btn-primary sm"><Icon name="plus" size={16} color="#fff" />새 기록</Link></>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
        <Stat compact icon="doc" value={data.records.length} label="누적 기록" />
        <Stat compact icon="folder" value={data.records.filter((r) => r.category === "프로젝트").length} label="프로젝트" />
        <Stat compact icon="chart" value={data.records.filter((r) => /\d/.test(r.result)).length} label="수치 성과" />
      </div>
      <section className="card stack">
        <div className="row between">
          <div className="row" style={{ ["--gap" as string]: "8px", flexWrap: "nowrap", overflowX: "auto", maxWidth: "100%" }}>
            <Chip small on={!cat} onClick={() => setCat(null)}>전체</Chip>
            {CATEGORIES.map((c) => <Chip small key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}
          </div>
          <Link href="/search" className="btn btn-secondary sm desk-only"><Icon name="search" size={16} />검색</Link>
        </div>
        {list.length === 0 ? (
          <Empty icon="doc" title="이 카테고리에는 아직 기록이 없어요" action={<Link href="/record" className="btn btn-light sm">기록하기</Link>} />
        ) : (
          <div className="stack" style={{ ["--gap" as string]: "4px" }}>
            {groups.map(([month, items]) => (
              <div key={month}>
                <div className="t-cap muted" style={{ fontWeight: 600, padding: "14px 2px 2px" }}>{month}</div>
                <div className="divided">
            {items.map((r) => (
              <Link key={r.id} href={`/records/${r.id}`} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "14px 2px", flexWrap: "nowrap" }}>
                {r.photo ? (
                  <img src={r.photo} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                ) : (
                  <span style={{ width: 56, height: 56, borderRadius: 12, background: "#F5F6FA", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon3D name={CAT_ICON[r.category]} size={36} /></span>
                )}
                <div className="grow stack" style={{ ["--gap" as string]: "4px" }}>
                  <b style={{ fontSize: 14 }}>{r.title}</b>
                  <span className="small muted">{r.period} · {r.result || "성과 미입력"}</span>
                  <div className="row" style={{ ["--gap" as string]: "6px" }}>
                    <span className="tag gray">{r.category}</span>
                    {r.skills.slice(0, 2).map((s) => <span key={s} className="tag">{s}</span>)}
                  </div>
                </div>
                <Icon name="right" size={18} color="#C4C7D4" />
              </Link>
            ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function RecordsPage() {
  return <Suspense><RecordsInner /></Suspense>;
}
