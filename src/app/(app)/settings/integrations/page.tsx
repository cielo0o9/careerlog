"use client";

import Link from "next/link";
import { Icon3D, PageHeader, Soon } from "@/components/ui";

const ITEMS: [string, string, string, boolean][] = [
  ["doc", "이력서 파일", "PDF, DOCX 업로드", true],
  ["folder", "노션", "프로젝트 페이지 가져오기", false],
  ["link", "깃허브", "커밋과 PR로 개발 기록 만들기", false],
  ["bell", "캘린더", "회의와 일정으로 주간 기록 알림", false],
];

export default function IntegrationsPage() {
  return (
    <>
      <PageHeader title="연동 관리" sub="연결한 서비스에서 작업 내용을 가져와 기록 초안을 만들어요" back={{ href: "/profile", label: "내 정보" }} />
      <p className="small muted mobile-block">연결한 서비스에서 작업 내용을 가져와 기록 초안을 만들어요.</p>
      <section className="card divided" style={{ padding: "4px 18px" }}>
        {ITEMS.map(([ic, t, s, on]) => (
          <div key={t} className="row" style={{ padding: "14px 0", flexWrap: "nowrap" }}>
            <Icon3D name={ic} size={34} />
            <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{t}</b><span className="small muted">{s}</span></span>
            {on ? <Link href="/onboarding/import" className="btn btn-light sm">업로드</Link> : <Soon />}
          </div>
        ))}
      </section>
    </>
  );
}
