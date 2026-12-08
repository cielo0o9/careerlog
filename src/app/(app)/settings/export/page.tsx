"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, PageHeader } from "@/components/ui";

export default function ExportPage() {
  const { data } = useStore();
  const [format, setFormat] = useState<"pdf" | "json">("json");
  const [done, setDone] = useState(false);

  function download() {
    if (format === "pdf") {
      window.print();
    } else {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "커리로그_기록_전체.json";
      a.click();
    }
    setDone(true);
  }

  const Opt = ({ k, title, sub }: { k: "pdf" | "json"; title: string; sub: string }) => (
    <button type="button" className={`select-card ${format === k ? "on" : ""}`} onClick={() => setFormat(k)} aria-pressed={format === k}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${format === k ? "var(--p)" : "#D1D5DB"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {format === k && <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--p)" }} />}
      </span>
      <span className="stack" style={{ ["--gap" as string]: "3px" }}><b>{title}</b><span className="small muted" style={{ fontWeight: 500 }}>{sub}</span></span>
    </button>
  );

  return (
    <>
      <PageHeader title="내 데이터 내보내기" back={{ href: "/settings/privacy", label: "개인정보 및 보안" }} />
      <h2 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.35 }}>모든 기록을<br />파일로 받아요</h2>
      <Opt k="json" title="JSON" sub="다른 서비스로 옮길 때" />
      <Opt k="pdf" title="PDF" sub="읽기 좋은 문서 형태 (인쇄 창에서 PDF로 저장)" />
      <section className="card row" style={{ flexWrap: "nowrap" }}>
        <Icon3D name="doc" size={38} />
        <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>커리로그_기록_전체</b><span className="small muted">기록 {data.records.length}개 · 포트폴리오 {data.portfolios.length}개</span></span>
        {done && <Icon name="check" size={20} color="#10B981" stroke={3} />}
      </section>
      <button className="btn btn-primary block" onClick={download}>다운로드</button>
    </>
  );
}
