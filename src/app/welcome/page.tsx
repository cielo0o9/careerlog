"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Icon3D, Logo } from "@/components/ui";

/** 앱 소개(온보딩) 3장. 휴대폰은 한 줄로, PC는 사진과 글을 양쪽에 놓아요. */
const SLIDES: { photo: string; alt: string; title: ReactNode; body: string; floats: [CSSProperties, string, ReactNode][] }[] = [
  {
    photo: "/photos/onboard.jpg", alt: "노트북 앞에서 일하는 모습",
    title: <>기록만 하세요.<br />포트폴리오는 <span style={{ color: "var(--p)" }}>핏폴리오</span>가.</>,
    body: "AI 질문에 답하면 경력이 정리되고, 공고 하나만 넣으면 맞춤 포트폴리오가 완성돼요.",
    floats: [[{ left: -8, top: "58%" }, "spark", "문제 · 행동 · 성과"], [{ right: -8, top: "30%" }, "target", <><span style={{ color: "var(--p)" }}>82%</span> 매칭</>], [{ right: 24, bottom: -18 }, "folder", "포트폴리오 완성"]],
  },
  {
    photo: "/photos/team.jpg", alt: "동료와 회의하는 모습",
    title: <>질문에 답하면<br /><span style={{ color: "var(--p)" }}>경력이 쌓여요</span></>,
    body: "이번 주에 한 일을 물어보면 답만 하세요. AI가 문제·행동·성과로 정리해 보관해요.",
    floats: [[{ left: -8, top: "22%" }, "chat", "이번 주 가장 의미 있던 일은?"], [{ right: -8, bottom: 26 }, "doc", "기록 5개 쌓임"]],
  },
  {
    photo: "/photos/office.jpg", alt: "밝은 사무실",
    title: <>공고 하나로<br /><span style={{ color: "var(--p)" }}>맞춤 포트폴리오</span></>,
    body: "지원할 공고를 넣으면 요구 역량과 내 기록을 비교해, 맞는 경험만 골라 정리해요.",
    floats: [[{ right: -8, top: "18%" }, "target", "요구 역량 3 / 3 충족"], [{ left: -8, bottom: 26 }, "award", "PDF·링크로 바로 지원"]],
  },
];

function Float({ style, icon, children }: { style: CSSProperties; icon: string; children: ReactNode }) {
  return (
    <div className="rise" style={{ position: "absolute", ...style, background: "#fff", borderRadius: 14, padding: "7px 12px 7px 7px", boxShadow: "0 14px 30px -14px rgba(30,27,75,.4)", display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>
      <Icon3D name={icon} size={26} />{children}
    </div>
  );
}

export default function WelcomePage() {
  const router = useRouter();
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;

  return (
    <div className="welcome">
      <div className="welcome-top">
        <span className="desk-only"><Logo size={24} /></span>
        <Link href="/login" className="small muted" style={{ textDecoration: "none", padding: "10px 0", marginLeft: "auto" }}>건너뛰기</Link>
      </div>
      <div className="welcome-grid">
        <div key={`p${i}`} className="welcome-photo rise">
          <img src={s.photo} alt={s.alt} />
          {s.floats.map(([style, icon, text], n) => <Float key={n} style={style} icon={icon}>{text}</Float>)}
        </div>
        <div className="welcome-text">
          <div key={`t${i}`} className="stack rise" style={{ ["--gap" as string]: "12px" }}>
            <h1 className="welcome-title">{s.title}</h1>
            <p className="sub" style={{ lineHeight: 1.65 }}>{s.body}</p>
          </div>
          <div className="row" style={{ ["--gap" as string]: "6px" }} role="tablist" aria-label="소개 순서">
            {SLIDES.map((_, n) => (
              <button key={n} role="tab" aria-selected={n === i} aria-label={`${n + 1}번째 소개`} onClick={() => setI(n)}
                style={{ width: n === i ? 22 : 8, height: 8, borderRadius: 4, border: 0, padding: 0, cursor: "pointer", background: n === i ? "var(--p)" : "#D1D5DB", transition: "width .25s var(--ease), background-color .25s" }} />
            ))}
          </div>
          <div className="welcome-cta">
            <button className="btn btn-primary block" onClick={() => (last ? router.push("/login") : setI(i + 1))}>{last ? "시작하기" : "다음"}</button>
            <Link href="/login" className="small muted" style={{ textDecoration: "none" }}>이미 계정이 있어요 <b style={{ color: "var(--p)" }}>로그인</b></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
