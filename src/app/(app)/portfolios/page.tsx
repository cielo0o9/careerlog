"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, MobileIconLink, PageHeader, dateKo } from "@/components/ui";

export default function PortfoliosPage() {
  const { data } = useStore();
  return (
    <>
      <PageHeader title="내 포트폴리오" mobileRight={<MobileIconLink href="/match" icon="plus" label="새 포트폴리오" />} sub={`만든 포트폴리오 ${data.portfolios.length}개 · 남은 이용권 ${data.credits}건`}
        actions={<Link href="/match" className="btn btn-primary sm"><Icon name="plus" size={16} color="#fff" />새 포트폴리오</Link>} />
      <div className="grid" style={{ ["--min" as string]: "260px", ["--gap" as string]: "20px" }}>
        <Link href="/match" style={{ textDecoration: "none", border: "2px dashed #C7C9F5", background: "#FAFAFF", borderRadius: 22, minHeight: 240, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "var(--p)" }}>
          <Icon3D name="target" size={52} />
          <b>새 포트폴리오 만들기</b>
          <span className="small muted">공고 링크만 붙여넣으면 돼요</span>
        </Link>
        {data.portfolios.map((p) => (
          <Link key={p.id} href={`/portfolios/${p.id}`} className="card flush" style={{ textDecoration: "none", color: "var(--d)", display: "flex", flexDirection: "column" }}>
            {p.cover ? <img src={p.cover} alt="" style={{ width: "100%", height: 160, objectFit: "cover" }} /> : <div style={{ height: 160, background: "linear-gradient(150deg,#E0E7FF,#C7C9F5)" }} />}
            <div className="row" style={{ padding: "16px 18px", flexWrap: "nowrap" }}>
              <div className="grow stack" style={{ ["--gap" as string]: "3px" }}>
                <b>{p.position}</b>
                <span className="small muted">{p.company || "회사명 미확인"} · {dateKo(p.createdAt)} · 매칭 {p.matchScore}%</span>
              </div>
              <span className={`tag ${p.paid ? "" : "gray"}`}>{p.paid ? "완성" : "초안"}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
