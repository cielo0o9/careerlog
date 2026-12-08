"use client";

import Link from "next/link";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { Chip } from "@/components/ui";

// 초안입니다. 출시 전 [대괄호] 항목을 확정하고, 필요하면 전문가 검토를 받으세요.
const TERMS = [
  ["제1조 목적", "이 약관은 핏폴리오가 제공하는 경력 기록과 포트폴리오 생성 서비스의 이용 조건을 정합니다."],
  ["제2조 서비스 내용", "회원은 경력을 기록하고, 채용공고에 맞춘 포트폴리오를 만들어 PDF나 링크로 내보낼 수 있습니다."],
  ["제3조 결제와 환불", "포트폴리오 1건은 9,900원, 3건 묶음은 24,900원입니다. 결제 후 7일 이내이고 포트폴리오를 내보내기 전이면 전액 환불됩니다. 내보낸 뒤에는 디지털 콘텐츠 특성상 환불이 제한됩니다."],
  ["제4조 AI 결과물", "AI가 만든 문장은 회원이 입력한 기록을 바탕으로 하며, 내보내기 전에 회원이 직접 확인해야 합니다."],
];
const PRIVACY = [
  ["수집하는 정보", "이메일, 이름, 직군과 연차, 회원이 입력하거나 업로드한 경력 기록과 이력서 파일"],
  ["이용 목적", "경력 기록 정리, 채용공고 분석, 포트폴리오 생성, 결제 처리"],
  ["처리 위탁 및 국외 이전", "AI 처리를 위해 Anthropic(미국)에 기록 내용이 전송됩니다. 전송된 데이터는 AI 학습에 쓰이지 않습니다. 데이터 저장은 Supabase(클라우드 데이터베이스)를 이용합니다."],
  ["보관과 삭제", "회원이 계정을 삭제하면 모든 기록을 지체 없이 삭제합니다. 관련 법령에 따라 결제 기록은 [보관 기간] 동안 보관합니다."],
];

export default function TermsPage() {
  const [tab, setTab] = useState<"terms" | "privacy">("terms");
  const list = tab === "terms" ? TERMS : PRIVACY;
  return (
    <AuthShell>
      <Link href="/login" className="small" style={{ fontWeight: 600, textDecoration: "none" }}>← 돌아가기</Link>
      <div className="stack" style={{ ["--gap" as string]: "6px" }}>
        <h1 className="h-page">약관 및 정책</h1>
        <span className="small muted">시행일 2026년 12월 31일 · 초안</span>
      </div>
      <div className="row" style={{ ["--gap" as string]: "8px" }}>
        <Chip on={tab === "terms"} onClick={() => setTab("terms")}>이용약관</Chip>
        <Chip on={tab === "privacy"} onClick={() => setTab("privacy")}>개인정보처리방침</Chip>
      </div>
      <section className="card divided" style={{ padding: "6px 28px" }}>
        {list.map(([t, s]) => (
          <div key={t} className="stack" style={{ padding: "18px 0", ["--gap" as string]: "6px" }}>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>{t}</h2>
            <p style={{ fontSize: 14, lineHeight: 1.75, color: "#4B5563" }}>{s}</p>
          </div>
        ))}
      </section>
    </AuthShell>
  );
}
