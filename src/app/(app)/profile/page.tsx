"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Avatar, Icon, Icon3D, Stat } from "@/components/ui";

export default function ProfilePage() {
  const { data } = useStore();
  const { profile } = data;
  const Menu = ({ icon, label, href, right }: { icon: string; label: string; href: string; right?: string }) => (
    <Link href={href} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "13px 0", flexWrap: "nowrap" }}>
      <Icon3D name={icon} size={32} /><b className="grow" style={{ fontWeight: 600 }}>{label}</b>
      {right && <span className="small muted">{right}</span>}<Icon name="right" size={18} color="#C4C7D4" />
    </Link>
  );
  const Quick = ({ icon, title, sub, href }: { icon: string; title: string; sub: string; href: string }) => (
    <Link href={href} className="card row" style={{ textDecoration: "none", color: "var(--d)", flexWrap: "nowrap" }}>
      <Icon3D name={icon} size={50} />
      <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{title}</b><span className="small muted">{sub}</span></span>
      <Icon name="right" size={18} color="#C4C7D4" />
    </Link>
  );
  return (
    <>
      <div style={{ borderRadius: 24, background: "radial-gradient(70% 120% at 90% 0%, #8B83FF 0%, transparent 60%), linear-gradient(150deg,#5B52F0,#3F37C9)", color: "#fff", padding: 28 }} className="row">
        <span style={{ borderRadius: "50%", border: "4px solid rgba(255,255,255,.85)", display: "inline-flex" }}><Avatar name={profile.name} size={84} /></span>
        <div className="grow stack" style={{ ["--gap" as string]: "6px", minWidth: 200 }}>
          <b style={{ fontSize: 24 }}>{profile.name}</b>
          <span style={{ opacity: 0.85 }}>{profile.title} · {profile.years} · {profile.status}</span>
        </div>
        <Link href="/settings" className="btn sm" style={{ background: "rgba(255,255,255,.16)", color: "#fff" }}><Icon name="pen" size={16} color="#fff" />프로필 수정</Link>
      </div>
      <div className="grid" style={{ ["--min" as string]: "160px" }}>
        <Stat icon="doc" value={data.records.length} label="기록" />
        <Stat icon="award" value={data.portfolios.length} label="포트폴리오" />
        <Stat icon="receipt" value={`${data.credits}건`} label="남은 이용권" />
      </div>
      <div className="grid" style={{ ["--min" as string]: "260px" }}>
        <Quick icon="clip" title="인사평가 자료" sub="쌓인 기록으로 자기평가 초안" href="/reports" />
        <Quick icon="coin" title="연봉협상 리포트" sub="성과 근거 정리" href="/reports?tab=salary" />
        <Quick icon="bookmark" title="분석한 공고" sub={`${data.jobs.length}개`} href="/jobs" />
      </div>
      <div className="grid" style={{ ["--min" as string]: "300px" }}>
        <section className="card divided" style={{ padding: "6px 22px" }}>
          <Menu icon="doc" label="내 포트폴리오" href="/portfolios" right={`${data.portfolios.length}개`} />
          <Menu icon="receipt" label="결제 내역" href="/settings#payments" />
          <Menu icon="target" label="공고 매칭 기록" href="/jobs" />
        </section>
        <section className="card divided" style={{ padding: "6px 22px" }}>
          <Menu icon="link" label="연동 관리" href="/settings#integrations" />
          <Menu icon="lock" label="개인정보 및 보안" href="/settings#privacy" />
          <Menu icon="chat" label="약관 및 정책" href="/terms" />
        </section>
      </div>
    </>
  );
}
