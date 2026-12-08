"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useStore } from "@/lib/store";
import { Chip, Icon, Icon3D, PageHeader, Soon } from "@/components/ui";

function ReportsInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"review" | "salary">(params.get("tab") === "salary" ? "salary" : "review");
  const { data } = useStore();
  const withNum = data.records.filter((r) => /\d/.test(r.result));
  const top = (withNum.length ? withNum : data.records).slice(0, 3);
  const draft = top.length
    ? `이번 기간에는 ${top.map((r) => r.title).join(", ")}에 집중했습니다. ` + top.map((r) => `${r.title}에서는 ${r.action}${r.result ? `, ${r.result}` : ""}의 결과를 냈습니다.`).join(" ")
    : "기록을 추가하면 자기평가 초안이 만들어져요.";

  return (
    <>
      <PageHeader title="리포트" sub="쌓인 기록으로 인사평가와 연봉협상 자료를 만들어요" back={{ href: "/profile", label: "내 정보" }} />
      <div className="row" style={{ ["--gap" as string]: "8px" }}>
        <Chip on={tab === "review"} onClick={() => setTab("review")}>인사평가 자료</Chip>
        <Chip on={tab === "salary"} onClick={() => setTab("salary")}>연봉협상 리포트</Chip>
        <Soon />
      </div>
      <div className="cols">
        <div className="main-col">
          {tab === "review" ? (
            <section className="card stack">
              <h2 className="h-sec">자기평가 초안</h2>
              <p style={{ fontSize: 15, lineHeight: 1.8, color: "#374151" }}>{draft}</p>
              <div className="row">
                <button className="btn btn-secondary sm" onClick={() => navigator.clipboard?.writeText(draft)}><Icon name="doc" size={16} />복사</button>
                <button className="btn btn-primary sm" onClick={() => window.print()}><Icon name="share" size={16} color="#fff" />PDF 저장</button>
              </div>
            </section>
          ) : (
            <section className="card divided">
              <h2 className="h-sec" style={{ paddingBottom: 12 }}>협상 근거</h2>
              {top.map((r) => (
                <div key={r.id} className="row" style={{ padding: "14px 0", flexWrap: "nowrap", alignItems: "flex-start" }}>
                  <b style={{ fontSize: 20, color: "var(--p)", minWidth: 110 }}>{(r.result.match(/[+-]?\d[\d.,]*\s*(%p|%|배|개|회|명)?/) || ["-"])[0]}</b>
                  <span className="stack" style={{ ["--gap" as string]: "3px" }}><b>{r.title}</b><span className="small muted">{r.result}</span></span>
                </div>
              ))}
            </section>
          )}
        </div>
        <section className="card side-col divided" style={{ gap: 0 }}>
          <h2 className="h-sec" style={{ paddingBottom: 10 }}>근거가 된 기록</h2>
          {top.map((r) => (
            <Link key={r.id} href={`/records/${r.id}`} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "12px 0", flexWrap: "nowrap" }}>
              <Icon3D name="folder" size={30} /><span className="grow stack" style={{ ["--gap" as string]: "2px" }}><b style={{ fontSize: 14 }}>{r.title}</b><span className="small muted">{r.period}</span></span>
              <Icon name="right" size={16} color="#C4C7D4" />
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}

export default function ReportsPage() {
  return <Suspense><ReportsInner /></Suspense>;
}
