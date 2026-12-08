"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Avatar, Icon, Icon3D, Stat } from "@/components/ui";

const MOBILE_MENUS: [string, string, string][][] = [
  [["doc", "내 포트폴리오", "/portfolios"], ["receipt", "결제 내역", "/settings/payments"], ["target", "분석한 공고", "/jobs"]],
  [["link", "연동 관리", "/settings/integrations"], ["lock", "개인정보 및 보안", "/settings/privacy"]],
];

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
  const unread = data.notices.some((n) => n.unread);
  const mobile = (
    <div className="mobile-block" style={{ margin: "-16px -18px 0" }}>
      <div style={{ background: "radial-gradient(90% 70% at 90% 0%, #8B83FF 0%, transparent 60%), linear-gradient(160deg,#5B52F0,#3F37C9)", padding: "12px 18px 64px", color: "#fff" }}>
        <div className="row" style={{ justifyContent: "flex-end", ["--gap" as string]: "4px" }}>
          <Link href="/notifications" aria-label="알림" style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <Icon name="bell" size={24} color="#fff" />{unread && <span style={{ position: "absolute", top: 9, right: 10, width: 8, height: 8, borderRadius: "50%", background: "#F87171" }} />}
          </Link>
          <Link href="/settings" aria-label="설정" style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="gear" size={24} color="#fff" /></Link>
        </div>
        <div className="stack center" style={{ alignItems: "center", ["--gap" as string]: "8px" }}>
          <span style={{ borderRadius: "50%", border: "3px solid rgba(255,255,255,.85)", display: "inline-flex" }}><Avatar name={profile.name} size={78} /></span>
          <Link href="/settings/profile" style={{ color: "#fff", textDecoration: "none", fontSize: 16, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 2 }}>{profile.name} 님<Icon name="right" size={18} color="#fff" stroke={2.4} /></Link>
          <span style={{ fontSize: 12, opacity: 0.8 }}>{profile.title} · {profile.years}</span>
        </div>
      </div>
      <div className="stack" style={{ padding: "0 18px", marginTop: -44, ["--gap" as string]: "12px" }}>
        <div className="card row" style={{ padding: "16px 8px", flexWrap: "nowrap", ["--gap" as string]: "0px", boxShadow: "0 16px 30px -20px rgba(30,27,75,.5)" }}>
          {([[data.records.length, "기록"], [data.portfolios.length, "포트폴리오"], [`${data.credits}건`, "남은 이용권"]] as [string | number, string][]).map(([n, t], i) => (
            <div key={t} className="grow stack center" style={{ alignItems: "center", ["--gap" as string]: "4px", borderLeft: i ? "1px solid #F1F2F6" : "none" }}>
              <b style={{ fontSize: 17, color: i === 2 ? "var(--p)" : undefined }}>{n}</b><span className="small muted">{t}</span>
            </div>
          ))}
        </div>
        <div className="card row" style={{ position: "relative", padding: "20px 8px 14px", flexWrap: "nowrap", marginTop: 8, ["--gap" as string]: "0px" }}>
          <span style={{ position: "absolute", left: 14, top: -12, background: "var(--d)", color: "#fff", borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>쌓인 기록으로 리포트를 만들 수 있어요</span>
          {([["clip", "인사평가 자료", "/reports"], ["coin", "연봉협상 리포트", "/reports?tab=salary"], ["bookmark", "분석한 공고", "/jobs"]] as [string, string, string][]).map(([ic, t, href]) => (
            <Link key={t} href={href} className="grow stack center" style={{ alignItems: "center", ["--gap" as string]: "8px", textDecoration: "none", color: "var(--d)", fontSize: 12, fontWeight: 600 }}><Icon3D name={ic} size={40} />{t}</Link>
          ))}
        </div>
        {MOBILE_MENUS.map((group, gi) => (
          <div key={gi} className="card divided" style={{ padding: "4px 18px" }}>
            {group.map(([ic, t, href]) => (
              <Link key={t} href={href} className="row" style={{ textDecoration: "none", color: "var(--d)", padding: "12px 0", flexWrap: "nowrap" }}>
                <Icon3D name={ic} size={30} /><span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{t}</span><Icon name="right" size={18} color="#C4C7D4" />
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <>
      {mobile}
      <div className="desk-only stack" style={{ ["--gap" as string]: "24px" }}>
      <div style={{ borderRadius: 24, background: "radial-gradient(70% 120% at 90% 0%, #8B83FF 0%, transparent 60%), linear-gradient(150deg,#5B52F0,#3F37C9)", color: "#fff", padding: 28 }} className="row">
        <span style={{ borderRadius: "50%", border: "4px solid rgba(255,255,255,.85)", display: "inline-flex" }}><Avatar name={profile.name} size={84} /></span>
        <div className="grow stack" style={{ ["--gap" as string]: "6px", minWidth: 200 }}>
          <b style={{ fontSize: 20 }}>{profile.name}</b>
          <span style={{ opacity: 0.85 }}>{profile.title} · {profile.years} · {profile.status}</span>
        </div>
        <Link href="/settings/profile" className="btn sm" style={{ background: "rgba(255,255,255,.16)", color: "#fff" }}><Icon name="pen" size={16} color="#fff" />프로필 수정</Link>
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
          <Menu icon="receipt" label="결제 내역" href="/settings/payments" />
          <Menu icon="target" label="공고 매칭 기록" href="/jobs" />
        </section>
        <section className="card divided" style={{ padding: "6px 22px" }}>
          <Menu icon="link" label="연동 관리" href="/settings/integrations" />
          <Menu icon="lock" label="개인정보 및 보안" href="/settings/privacy" />
          <Menu icon="chat" label="약관 및 정책" href="/terms" />
        </section>
      </div>
      </div>
    </>
  );
}
