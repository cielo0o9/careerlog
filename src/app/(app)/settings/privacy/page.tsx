"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, PageHeader, Soon } from "@/components/ui";

export default function PrivacyPage() {
  const { reset, session, signOut } = useStore();
  const Row = ({ icon, title, sub, href, right, red }: { icon: string; title: string; sub: string; href?: string; right?: React.ReactNode; red?: boolean }) => {
    const inner = (
      <>
        <Icon3D name={icon} size={34} />
        <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b style={{ color: red ? "var(--red)" : undefined }}>{title}</b><span className="small muted">{sub}</span></span>
        {right ?? <Icon name="right" size={18} color="#C4C7D4" />}
      </>
    );
    return href ? (
      <Link href={href} className="row" style={{ padding: "14px 0", flexWrap: "nowrap", textDecoration: "none", color: "var(--d)" }}>{inner}</Link>
    ) : (
      <div className="row" style={{ padding: "14px 0", flexWrap: "nowrap" }}>{inner}</div>
    );
  };
  return (
    <>
      <PageHeader title="개인정보 및 보안" back={{ href: "/profile", label: "내 정보" }} />
      <div className="row" style={{ background: "linear-gradient(150deg,#5B52F0,#3F37C9)", color: "#fff", borderRadius: 22, padding: 20, flexWrap: "nowrap" }}>
        <Icon3D name="lock" size={52} />
        <span className="stack" style={{ ["--gap" as string]: "6px" }}><b style={{ fontSize: 15 }}>내 기록은 나만 봐요</b><span className="small" style={{ opacity: 0.88, lineHeight: 1.55 }}>AI 학습에 쓰지 않고, 언제든 내보내거나 삭제할 수 있어요.</span></span>
      </div>
      <section className="card divided" style={{ padding: "4px 18px" }}>
        <Row icon="spark" title="민감 정보 자동 가림" sub="포트폴리오 미리보기에서 켜고 끌 수 있어요" right={<Icon name="check" size={20} color="#10B981" stroke={3} />} />
        <Row icon="doc" title="내 데이터 내보내기" sub="모든 기록을 파일로 받아요" href="/settings/export" />
        <Row icon="receipt" title="약관 및 정책" sub="이용약관, 개인정보처리방침" href="/terms" />
        {!session && <Row icon="chart" title="샘플 데이터로 초기화" sub="예시 기록이 있는 처음 상태로 되돌려요" right={<button className="btn btn-secondary sm" onClick={() => { reset(); location.href = "/home"; }}>초기화</button>} />}
      </section>
      <section className="card divided" style={{ padding: "4px 18px" }}>
        <Row icon="link" title="로그아웃" sub={session?.user.email || "이 기기에서 로그아웃해요"} right={<button className="btn btn-secondary sm" onClick={async () => { await signOut(); location.href = "/login"; }}>로그아웃</button>} />
        <Row icon="bookmark" title="계정 삭제" sub="모든 기록과 포트폴리오가 영구 삭제돼요" href="/settings/delete" red />
      </section>
    </>
  );
}
