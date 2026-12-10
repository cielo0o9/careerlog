"use client";

import { CompanyInfo } from "@/components/CompanyInfo";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import AuthShell from "@/components/AuthShell";
import { Chip } from "@/components/ui";
import { COMPANY } from "@/lib/company";

/*
 * 이용약관·개인정보처리방침 초안
 * 출시 전에 사업자 정보(src/lib/company.ts)를 채우고, 가능하면 전문가 검토를 받으세요.
 */
const BRAND = COMPANY.brand;
const NAME = COMPANY.name || BRAND;
const OFFICER = COMPANY.privacyOfficer || "대표자";
const CONTACT = [COMPANY.email, COMPANY.phone].filter(Boolean).join(" · ") || "사이트 하단 문의처";

const TERMS: [string, string][] = [
  ["제1조 목적", `이 약관은 ${NAME}(이하 "회사")가 제공하는 ${BRAND} 경력 기록과 포트폴리오 생성 서비스(이하 "서비스")의 이용 조건과 절차, 회사와 회원의 권리·의무를 정합니다.`],
  ["제2조 회원가입", "회원은 카카오·구글 계정 또는 이메일로 가입할 수 있습니다. 만 14세 미만은 가입할 수 없습니다. 다른 사람의 정보로 가입하면 이용이 제한될 수 있습니다."],
  ["제3조 서비스 내용", "회원은 경력을 기록하고, 채용공고에 맞춘 포트폴리오를 만들어 PDF나 링크로 내보낼 수 있습니다. 기록하기와 미리보기는 무료이며, 내보내기는 유료입니다."],
  ["제4조 결제와 환불", "포트폴리오 1건은 9,900원, 3건 묶음은 24,900원입니다. 결제 후 7일 이내이고 포트폴리오를 내보내기(PDF 저장·링크 공유) 전이면 전액 환불됩니다. 내보낸 뒤에는 디지털 콘텐츠 특성상 환불이 제한됩니다. 묶음 상품은 쓰지 않은 건수만큼 환불됩니다."],
  ["제5조 AI 결과물", "AI가 만든 문장은 회원이 입력한 기록만을 바탕으로 합니다. 회사는 회원이 입력하지 않은 성과나 숫자를 만들지 않도록 노력하지만, 내보내기 전에 회원이 내용을 직접 확인해야 합니다."],
  ["제6조 기록의 권리", "회원이 입력한 기록과 만든 포트폴리오의 권리는 회원에게 있습니다. 회사는 서비스 제공 목적으로만 이를 처리하며, AI 학습에 쓰지 않습니다."],
  ["제7조 회원의 의무", "회원은 다른 사람의 경력을 자기 것처럼 쓰거나, 소속 회사의 영업 비밀을 공개해서는 안 됩니다. 민감 정보 가리기 기능을 활용해 주세요."],
  ["제8조 서비스 변경과 중단", "회사는 서비스 개선을 위해 기능을 바꿀 수 있으며, 중요한 변경은 7일 전에 알립니다. 천재지변이나 시스템 장애로 서비스가 중단될 수 있습니다."],
  ["제9조 탈퇴", "회원은 언제든 설정에서 계정을 삭제할 수 있습니다. 삭제하면 기록과 포트폴리오는 복구할 수 없습니다."],
  ["제10조 분쟁 해결", "분쟁이 생기면 회사와 회원이 성실히 협의합니다. 협의가 되지 않으면 관련 법령과 회사 소재지 관할 법원에 따릅니다."],
];

const PRIVACY: [string, string][] = [
  ["1. 처리 목적", "회원 가입과 관리, 경력 기록 정리, 채용공고 분석, 포트폴리오 생성과 공유, 결제와 환불 처리, 고객 문의 응대, 기록 알림 발송에 개인정보를 처리합니다."],
  ["2. 처리 항목", "필수: 이메일, 이름, 로그인 계정 식별값 / 선택: 직군, 연차, 지금 상황, 회원이 입력하거나 올린 경력 기록과 이력서 파일, 분석한 채용공고 / 결제 시: 결제 수단 정보는 결제대행사가 처리하며 회사는 결제 승인 번호와 금액만 보관 / 자동 수집: 접속 기록, 기기 정보"],
  ["3. 보유 기간", "회원 탈퇴 시 지체 없이 파기합니다. 다만 관련 법령에 따라 계약·청약철회 및 대금결제 기록은 5년, 소비자 불만·분쟁 처리 기록은 3년(전자상거래법), 접속 기록은 3개월(통신비밀보호법) 보관합니다."],
  ["4. 제3자 제공", "회원의 동의 없이 개인정보를 제3자에게 제공하지 않습니다. 회원이 공개로 둔 포트폴리오 링크는 링크를 가진 사람이 볼 수 있습니다."],
  ["5. 처리 위탁", "결제 처리: KG이니시스, 포트원 / 데이터 보관: Supabase / 서비스 호스팅: Vercel / AI 처리: Anthropic. 위탁받은 업체가 개인정보를 안전하게 처리하도록 관리합니다."],
  ["6. 국외 이전", "AI 처리와 데이터 보관을 위해 다음과 같이 국외로 이전합니다. Anthropic(미국): 회원이 입력한 경력 기록·채용공고 내용, 이용할 때마다 암호화된 통신으로 전송, AI 학습에 쓰이지 않으며 처리 후 보관하지 않음 / Supabase·Vercel(해외 클라우드): 회원 정보와 기록, 탈퇴 시까지 보관. 국외 이전을 원하지 않으면 서비스 이용을 중단하고 탈퇴할 수 있으나, 이 경우 서비스를 이용할 수 없습니다."],
  ["7. 파기", "보유 기간이 끝나거나 목적을 달성한 개인정보는 지체 없이 복구할 수 없는 방법으로 삭제합니다."],
  ["8. 회원의 권리", "회원은 언제든 자기 개인정보를 조회·수정·삭제하거나 처리 정지를 요청할 수 있습니다. 설정에서 직접 하거나 문의처로 요청하면 지체 없이 처리합니다. 내 데이터 내보내기로 전체 기록을 받을 수 있습니다."],
  ["9. 안전성 확보 조치", "통신 구간 암호화(HTTPS), 데이터베이스 접근 권한 분리(회원 본인 데이터만 접근), 접근 기록 보관, 개인정보 취급자 최소화를 시행합니다."],
  ["10. 자동 수집 장치", "로그인 유지와 화면 설정 저장을 위해 브라우저 저장소(쿠키·로컬 저장소)를 씁니다. 브라우저 설정에서 거부할 수 있으나 로그인이 유지되지 않을 수 있습니다."],
  ["11. 개인정보 보호책임자", `책임자: ${OFFICER} / 문의: ${CONTACT}. 개인정보 침해 신고는 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118)에 할 수도 있습니다.`],
  ["12. 변경", "이 방침이 바뀌면 시행 7일 전에 서비스 화면에 알립니다."],
];

function TermsInner() {
  const params = useSearchParams();
  const [tab, setTab] = useState<"terms" | "privacy">(params.get("tab") === "privacy" ? "privacy" : "terms");
  const list = tab === "terms" ? TERMS : PRIVACY;
  return (
    <AuthShell>
      <Link href="/" className="small" style={{ fontWeight: 600, textDecoration: "none" }}>← 돌아가기</Link>
      <div className="stack" style={{ ["--gap" as string]: "6px" }}>
        <h1 className="h-page">약관 및 정책</h1>
        <span className="small muted">시행일 2026년 12월 31일 · 초안</span>
      </div>
      <div className="row" style={{ ["--gap" as string]: "8px" }}>
        <Chip on={tab === "terms"} onClick={() => setTab("terms")}>이용약관</Chip>
        <Chip on={tab === "privacy"} onClick={() => setTab("privacy")}>개인정보처리방침</Chip>
      </div>
      <section className="card divided" style={{ padding: "4px 24px" }}>
        {list.map(([t, s]) => (
          <div key={t} className="stack" style={{ padding: "16px 0", ["--gap" as string]: "6px" }}>
            <h2 style={{ fontSize: 14, fontWeight: 700 }}>{t}</h2>
            <p style={{ fontSize: 13, lineHeight: 1.75, color: "var(--text-2)" }}>{s}</p>
          </div>
        ))}
      </section>
      <CompanyInfo />
    </AuthShell>
  );
}

export default function TermsPage() {
  return <Suspense><TermsInner /></Suspense>;
}
