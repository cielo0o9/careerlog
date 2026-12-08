"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Avatar, Icon, Logo } from "./ui";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/home", label: "홈", icon: "home", match: ["/home"] },
  { href: "/records", label: "기록", icon: "pen", match: ["/records", "/record"] },
  { href: "/portfolios", label: "포트폴리오", icon: "folderup", match: ["/portfolios", "/pay"] },
  { href: "/match", label: "공고", icon: "target", match: ["/match", "/jobs"] },
  { href: "/profile", label: "내 정보", icon: "user", match: ["/profile", "/settings", "/reports"] },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname() || "";
  const { data } = useStore();
  const unread = data.notices.some((n) => n.unread);
  // 화면마다 PC에서의 내용 폭: 한 줄 목록·설정은 좁게, 두 단 화면은 넓게
  const NARROW = ["/filter", "/share/", "/settings/", "/search", "/notifications", "/pay/done/", "/record"];
  const MID = ["/records", "/jobs", "/portfolios", "/settings"];
  const width = path === "/record" || NARROW.some((p) => p !== "/record" && path.startsWith(p)) ? "w-narrow"
    : MID.some((p) => path === p) ? "w-mid" : "";
  const isOn = (m: string[]) => m.some((p) => path === p || path.startsWith(p + "/"));

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="사이드 메뉴">
        <div style={{ padding: "0 10px 22px" }}><Logo href="/home" /></div>
        <nav aria-label="주요 메뉴" className="stack" style={{ ["--gap" as string]: "4px" }}>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`nav-item ${isOn(n.match) ? "on" : ""}`}>
              <Icon name={n.icon} size={19} color={isOn(n.match) ? "var(--d)" : "#A3A7B7"} />
              {n.label === "공고" ? "공고 매칭" : n.label}
            </Link>
          ))}
        </nav>
        <div className="stack" style={{ marginTop: "auto", ["--gap" as string]: "10px" }}>
          <Link href="/record" className="btn btn-primary block"><Icon name="plus" size={18} color="#fff" />이번 주 기록하기</Link>
          <Link href="/login" className="small muted" style={{ padding: "8px 14px", textDecoration: "none" }}>로그아웃</Link>
        </div>
      </aside>

      <div className="main">
        <header className="topbar no-print">
          <span className="mobile-only"><Logo size={22} href="/home" /></span>
          <Link href="/search" className="searchbox desk-only"><Icon name="search" size={18} color="#9CA3AF" />기록, 프로젝트, 성과 검색</Link>
          <div className="row" style={{ ["--gap" as string]: "8px", flexWrap: "nowrap" }}>
            <Link href="/search" className="iconbtn mobile-only" aria-label="검색" style={{ display: undefined }}><Icon name="search" size={20} /></Link>
            <Link href="/notifications" className="iconbtn" aria-label="알림">
              <Icon name="bell" size={20} />
              {unread && <span className="dot" />}
            </Link>
            <Link href="/profile" className="row desk-only" style={{ ["--gap" as string]: "10px", textDecoration: "none", color: "var(--d)", fontWeight: 600, fontSize: 13 }}>
              <Avatar name={data.profile.name} />{data.profile.name}
            </Link>
          </div>
        </header>
        <main className={`content ${width}`}>{children}</main>
      </div>

      <nav className="bottomnav no-print" aria-label="하단 메뉴">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={isOn(n.match) ? "on" : ""}>
            <Icon name={n.icon} size={22} color={isOn(n.match) ? "var(--d)" : "#A3A7B7"} stroke={isOn(n.match) ? 2.1 : 1.8} />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
