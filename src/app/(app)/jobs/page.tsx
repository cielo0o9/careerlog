"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Empty, Icon, PageHeader, dateKo } from "@/components/ui";

export default function JobsPage() {
  const { data } = useStore();
  const pfByJob = new Map(data.portfolios.map((p) => [p.jobId, p]));
  return (
    <>
      <PageHeader title="분석한 공고" sub="공고 분석과 매칭 기록" back={{ href: "/match", label: "공고 매칭" }}
        actions={<Link href="/match" className="btn btn-primary sm"><Icon name="plus" size={16} color="#fff" />새 공고 분석</Link>} />
      {data.jobs.length === 0 ? (
        <Empty icon="target" title="아직 분석한 공고가 없어요" sub="지원할 공고의 링크나 본문을 넣어보세요" action={<Link href="/match" className="btn btn-light sm">공고 분석하기</Link>} />
      ) : (
        <section className="card divided">
          {data.jobs.map((j) => {
            const p = pfByJob.get(j.id);
            return (
              <Link key={j.id} href={p ? `/portfolios/${p.id}` : "/match"} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "14px 2px" }}>
                <img src="/photos/office.jpg" alt="" style={{ width: 60, height: 60, borderRadius: 14, objectFit: "cover" }} />
                <div className="grow stack" style={{ ["--gap" as string]: "3px", minWidth: 180 }}>
                  <span className="small muted">{j.company || "회사명 미확인"} · {dateKo(j.createdAt)}</span>
                  <b>{j.position}</b>
                </div>
                {p && <b style={{ color: p.matchScore >= 70 ? "var(--p)" : "#D97706", fontSize: 18 }}>{p.matchScore}%</b>}
                <span className="btn btn-light sm">{p ? "포트폴리오 보기" : "다시 분석"}</span>
              </Link>
            );
          })}
        </section>
      )}
    </>
  );
}
