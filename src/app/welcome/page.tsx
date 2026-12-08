import Link from "next/link";
import { Icon3D } from "@/components/ui";

/** 앱 첫 화면(온보딩). 휴대폰에서 '홈 화면에 추가'로 열면 여기서 시작해요. */
export default function WelcomePage() {
  const float = (style: React.CSSProperties, icon: string, text: React.ReactNode) => (
    <div style={{ position: "absolute", ...style, background: "#fff", borderRadius: 16, padding: "8px 12px 8px 8px", boxShadow: "0 14px 30px -14px rgba(30,27,75,.45)", display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700 }}>
      <Icon3D name={icon} size={30} />{text}
    </div>
  );
  return (
    <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", background: "var(--bg)" }}>
      <div className="stack" style={{ width: "100%", maxWidth: 440, padding: "16px 20px 32px", ["--gap" as string]: "20px" }}>
        <div className="row" style={{ justifyContent: "flex-end" }}><Link href="/login" className="small muted" style={{ textDecoration: "none", padding: "10px 0" }}>건너뛰기</Link></div>
        <div style={{ position: "relative", height: 340 }}>
          <img src="/photos/onboard.jpg" alt="노트북 앞에서 일하는 모습" style={{ width: "100%", height: 300, objectFit: "cover", borderRadius: 28, display: "block" }} />
          {float({ left: -6, top: 196 }, "spark", "문제 · 행동 · 성과")}
          {float({ right: -6, top: 112 }, "target", <><span style={{ color: "var(--p)" }}>82%</span> 매칭</>)}
          {float({ right: 24, bottom: 0 }, "folder", "포트폴리오 완성")}
        </div>
        <div className="stack" style={{ ["--gap" as string]: "12px" }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.35, letterSpacing: -0.5 }}>기록만 하세요.<br />포트폴리오는 <span style={{ color: "var(--p)" }}>핏폴리오</span>가.</h1>
          <p className="muted" style={{ lineHeight: 1.6 }}>AI 질문에 답하면 경력이 정리되고, 공고 하나만 넣으면 맞춤 포트폴리오가 완성돼요.</p>
        </div>
        <div className="row" style={{ ["--gap" as string]: "6px" }}>
          <span style={{ width: 22, height: 8, borderRadius: 4, background: "var(--p)" }} /><span style={{ width: 8, height: 8, borderRadius: 4, background: "#D1D5DB" }} /><span style={{ width: 8, height: 8, borderRadius: 4, background: "#D1D5DB" }} />
        </div>
        <div className="stack" style={{ marginTop: "auto", alignItems: "center", ["--gap" as string]: "12px" }}>
          <Link href="/login" className="btn btn-primary block">시작하기</Link>
          <Link href="/login" className="small muted" style={{ textDecoration: "none" }}>이미 계정이 있어요 <b style={{ color: "var(--p)" }}>로그인</b></Link>
        </div>
      </div>
    </div>
  );
}
