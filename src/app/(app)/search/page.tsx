"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Chip, Icon, Icon3D, PageHeader } from "@/components/ui";

export default function SearchPage() {
  const { data } = useStore();
  const [q, setQ] = useState("");
  const t = q.trim().toLowerCase();
  const recs = t ? data.records.filter((r) => [r.title, r.problem, r.action, r.result, ...r.skills].join(" ").toLowerCase().includes(t)) : [];
  const pfs = t ? data.portfolios.filter((p) => [p.position, p.company, p.summary].join(" ").toLowerCase().includes(t)) : [];

  return (
    <>
      <PageHeader title="검색" back={{ href: "/home", label: "홈" }} sub={t ? `"${q}" 검색 결과 ${recs.length + pfs.length}개` : "기록과 포트폴리오를 찾아요"} />
      <label style={{ height: 56, borderRadius: 16, background: "#fff", border: "2px solid var(--p)", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
        <Icon name="search" size={20} color="var(--p)" />
        <input autoFocus aria-label="검색어" value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 결제, 리서치, 온보딩" style={{ border: 0, outline: "none", fontSize: 15, width: "100%" }} />
      </label>
      <div className="row" style={{ ["--gap" as string]: "8px" }}>
        <span className="small muted">추천 검색</span>
        {["결제", "온보딩", "리서치", "디자인 시스템"].map((s) => <Chip small key={s} onClick={() => setQ(s)}>{s}</Chip>)}
      </div>
      {t && (
        <div className="cols">
          <section className="card main-col divided" style={{ gap: 0 }}>
            <h2 className="h-sec" style={{ paddingBottom: 10 }}>기록 {recs.length}</h2>
            {recs.length === 0 && <p className="small muted" style={{ padding: "12px 0" }}>일치하는 기록이 없어요.</p>}
            {recs.map((r) => (
              <Link key={r.id} href={`/records/${r.id}`} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "12px 0", flexWrap: "nowrap" }}>
                {r.photo ? <img src={r.photo} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover" }} /> : <Icon3D name="doc" size={44} />}
                <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{r.title}</b><span className="small muted">{r.result}</span></span>
                <span className="tag">{r.category}</span>
              </Link>
            ))}
          </section>
          <section className="card side-col divided" style={{ gap: 0 }}>
            <h2 className="h-sec" style={{ paddingBottom: 10 }}>포트폴리오 {pfs.length}</h2>
            {pfs.length === 0 && <p className="small muted" style={{ padding: "12px 0" }}>일치하는 포트폴리오가 없어요.</p>}
            {pfs.map((p) => (
              <Link key={p.id} href={`/portfolios/${p.id}`} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "12px 0" }}>
                <Icon3D name="doc" size={40} /><span className="stack" style={{ ["--gap" as string]: "2px" }}><b>{p.position}</b><span className="small muted">{p.company || "회사명 미확인"}</span></span>
              </Link>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
