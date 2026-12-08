import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import { Icon, Icon3D, Logo } from "@/components/ui";
import { COMPANY, companyLines } from "@/lib/company";

const W: React.CSSProperties = { maxWidth: 1160, margin: "0 auto", padding: "0 24px", width: "100%" };

function Phone({ src, scale = 1 }: { src: string; scale?: number }) {
  return (
    <div style={{ width: 280 * scale, height: 560 * scale, borderRadius: 40 * scale, border: "9px solid #14123A", overflow: "hidden", background: "#F5F6FA", boxShadow: "0 40px 80px -36px rgba(30,27,75,.55)", flexShrink: 0, position: "relative" }}>
      <img src={src} alt="" style={{ width: "100%", height: "55%", objectFit: "cover", display: "block" }} />
      <div className="stack" style={{ padding: 14, ["--gap" as string]: "8px" }}>
        <div style={{ height: 14, width: "70%", borderRadius: 7, background: "#1E1B4B" }} />
        <div style={{ height: 10, width: "90%", borderRadius: 5, background: "#D7DAE6" }} />
        <div style={{ height: 10, width: "60%", borderRadius: 5, background: "#D7DAE6" }} />
        <div style={{ height: 40, borderRadius: 12, background: "var(--p)", marginTop: 8 }} />
      </div>
    </div>
  );
}

export default function Landing() {
  const problems = [
    ["chat", "뭘 했는지 기억이 안 나요", "몇 년 치 일을 지원서 앞에서 한 번에 떠올리려니 막막해요."],
    ["chart", "성과로 쓰는 법을 몰라요", "열심히 한 일인데, 막상 쓰면 업무 나열처럼 보여요."],
    ["doc", "공고마다 새로 만들기 지쳐요", "회사마다 강조할 경험이 달라서 매번 처음부터 다시 써요."],
  ];
  const steps = [["pen", "기록하기", "이력서를 올리거나 AI 질문에 답하면 경험이 쌓여요."], ["spark", "AI가 정리", "문제·행동·성과 구조로 정리하고 역량 태그를 붙여요."], ["folder", "맞춤 포트폴리오", "공고를 넣으면 관련 경험을 골라 포트폴리오로 만들어요."]];
  return (
    <div style={{ background: "var(--bg)" }}>
      <header style={{ borderBottom: "1px solid var(--line)", background: "rgba(245,246,250,.92)", position: "sticky", top: 0, zIndex: 5, backdropFilter: "blur(8px)" }}>
        <div className="row between" style={{ ...W, minHeight: 72 }}>
          <Logo />
          <nav className="row" style={{ ["--gap" as string]: "24px", fontSize: 15, fontWeight: 600 }} aria-label="주요 메뉴">
            <a href="#how" className="desk-only" style={{ color: "#374151", textDecoration: "none" }}>사용 방법</a>
            <a href="#pricing" className="desk-only" style={{ color: "#374151", textDecoration: "none" }}>요금</a>
            <Link href="/login" style={{ color: "#374151", textDecoration: "none" }}>로그인</Link>
            <a href="#signup" className="btn btn-primary sm">사전 신청</a>
          </nav>
        </div>
      </header>

      <section style={{ padding: "72px 0 40px" }}>
        <div className="row between" style={{ ...W, ["--gap" as string]: "48px", alignItems: "center" }}>
          <div className="stack" style={{ flex: "1 1 440px", maxWidth: 560, ["--gap" as string]: "22px" }}>
            <span className="row small" style={{ alignSelf: "flex-start", background: "#fff", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 14px", fontWeight: 600, color: "var(--p)", ["--gap" as string]: "6px" }}>
              <Icon name="spark" size={16} />12월 31일 출시 · 지금 사전 신청 중
            </span>
            <h1 style={{ fontSize: "clamp(38px, 5.2vw, 60px)", fontWeight: 700, lineHeight: 1.2, letterSpacing: -1.5 }}>기록만 하세요.<br />포트폴리오는<br /><span style={{ color: "var(--p)" }}>핏폴리오</span>가.</h1>
            <p style={{ fontSize: 19, lineHeight: 1.65, color: "#4B5563" }}>AI 질문에 답하면 경력이 성과 중심으로 정리되고, 공고 하나만 넣으면 맞춤 포트폴리오가 완성돼요.</p>
            <WaitlistForm />
            <span className="small muted">사전 신청하면 첫 포트폴리오 1건 무료 · <Link href="/welcome" style={{ fontWeight: 600 }}>앱 미리 써보기</Link></span>
          </div>
          <div className="row hero-phones" style={{ flex: "1 1 380px", justifyContent: "center", ["--gap" as string]: "0px", flexWrap: "nowrap" }}>
            <div style={{ transform: "translateY(30px) rotate(-4deg)", marginRight: -50 }}><Phone src="/photos/office.jpg" scale={0.9} /></div>
            <div style={{ position: "relative", zIndex: 1 }}><Phone src="/photos/banner.jpg" /></div>
          </div>
        </div>
      </section>

      <section style={{ padding: "72px 0" }}>
        <div className="stack" style={{ ...W, ["--gap" as string]: "32px" }}>
          <h2 className="center" style={{ fontSize: "clamp(26px, 3.4vw, 38px)", fontWeight: 700 }}>포트폴리오 만들 때, 이런 적 없나요?</h2>
          <div className="grid" style={{ ["--min" as string]: "260px", ["--gap" as string]: "20px" }}>
            {problems.map(([i, t, s]) => (
              <div key={t} className="card stack" style={{ padding: 28 }}><Icon3D name={i} size={48} /><b style={{ fontSize: 19 }}>{t}</b><p className="muted" style={{ lineHeight: 1.6 }}>{s}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" style={{ padding: "72px 0", background: "#fff" }}>
        <div className="stack" style={{ ...W, ["--gap" as string]: "40px" }}>
          <div className="stack center" style={{ ["--gap" as string]: "10px" }}>
            <span style={{ fontWeight: 700, color: "var(--p)" }}>사용 방법</span>
            <h2 style={{ fontSize: "clamp(26px, 3.4vw, 38px)", fontWeight: 700 }}>세 단계면 지원 준비 끝</h2>
          </div>
          <div className="grid" style={{ ["--min" as string]: "240px", ["--gap" as string]: "32px" }}>
            {steps.map(([i, t, s], n) => (
              <div key={t} className="stack" style={{ ["--gap" as string]: "10px" }}>
                <div className="row"><Icon3D name={i} size={52} /><span className="small" style={{ fontWeight: 700, color: "var(--p)" }}>STEP {n + 1}</span></div>
                <b style={{ fontSize: 21 }}>{t}</b><p className="muted" style={{ lineHeight: 1.6 }}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 0", background: "var(--d)" }}>
        <div className="stack" style={{ ...W, ["--gap" as string]: "32px" }}>
          <h2 className="center" style={{ fontSize: "clamp(26px, 3.4vw, 38px)", fontWeight: 700, color: "#fff" }}>내 경력은 안전하게</h2>
          <div className="grid" style={{ ["--min" as string]: "260px", ["--gap" as string]: "20px" }}>
            {[["lock", "AI 학습에 쓰지 않아요", "입력한 기록은 포트폴리오를 만드는 데만 써요."], ["doc", "언제든 내보내고 삭제", "모든 기록을 파일로 받거나 한 번에 지울 수 있어요."], ["clip", "내보내기 전 직접 확인", "AI가 만든 내용은 꼭 확인하고 고친 뒤에 내보내요."]].map(([i, t, s]) => (
              <div key={t} className="stack" style={{ padding: 24, borderRadius: 22, background: "rgba(255,255,255,.08)", ["--gap" as string]: "10px" }}>
                <Icon3D name={i} size={40} /><b style={{ fontSize: 18, color: "#fff" }}>{t}</b><p style={{ color: "#C7C9E8", lineHeight: 1.6 }}>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" style={{ padding: "88px 0" }}>
        <div className="stack" style={{ ...W, alignItems: "center", ["--gap" as string]: "36px" }}>
          <div className="stack center" style={{ ["--gap" as string]: "10px" }}>
            <span style={{ fontWeight: 700, color: "var(--p)" }}>요금</span>
            <h2 style={{ fontSize: "clamp(26px, 3.4vw, 38px)", fontWeight: 700 }}>기록은 무료, 필요할 때만 결제</h2>
          </div>
          <div className="row" style={{ ["--gap" as string]: "20px", justifyContent: "center", width: "100%", alignItems: "stretch" }}>
            {[
              { t: "기록", p: "무료", s: "평소에 경력을 쌓아두세요", items: ["경험 입력과 AI 정리", "기록 보관함", "이력서에서 가져오기"], hi: false },
              { t: "포트폴리오", p: "9,900원 / 건", s: "3건 묶음은 24,900원 (1건당 8,300원)", items: ["공고 맞춤 경험 구성", "매칭도 분석", "PDF 다운로드"], hi: true },
            ].map((x) => (
              <div key={x.t} className="card stack" style={{ flex: "1 1 300px", maxWidth: 420, border: x.hi ? "2px solid var(--p)" : "1px solid var(--line)", padding: 30 }}>
                <b style={{ color: x.hi ? "var(--p)" : "var(--d)" }}>{x.t}</b>
                <b style={{ fontSize: 32 }}>{x.p}</b>
                <span className="small muted">{x.s}</span>
                <div className="stack" style={{ borderTop: "1px solid #F1F2F6", paddingTop: 12, ["--gap" as string]: "10px" }}>
                  {x.items.map((i) => <span key={i} className="row" style={{ ["--gap" as string]: "8px", flexWrap: "nowrap" }}><Icon name="check" size={18} color="var(--p)" stroke={2.6} />{i}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="signup" style={{ padding: "0 0 88px" }}>
        <div style={W}>
          <div className="row between" style={{ borderRadius: 32, background: "linear-gradient(120deg,#4F46E5,#6D5BF5 60%,#8B7CFF)", padding: "clamp(32px,6vw,60px)", ["--gap" as string]: "28px" }}>
            <div className="stack" style={{ flex: "1 1 360px", color: "#fff", ["--gap" as string]: "12px" }}>
              <h2 style={{ fontSize: "clamp(26px, 3.6vw, 40px)", fontWeight: 700, lineHeight: 1.3 }}>다음 지원서는<br />핏폴리오로 준비하세요</h2>
              <p style={{ opacity: 0.88 }}>출시 소식을 가장 먼저 알려드릴게요.</p>
            </div>
            <div style={{ flex: "1 1 360px" }}><WaitlistForm dark /></div>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid var(--line)", padding: "28px 0 40px", background: "#fff" }}>
        <div className="stack small muted" style={{ ...W, ["--gap" as string]: "14px" }}>
          <div className="row" style={{ ["--gap" as string]: "18px" }}>
            <Link href="/terms" style={{ color: "inherit" }}>이용약관</Link>
            <Link href="/terms?tab=privacy" style={{ color: "var(--text)", fontWeight: 700 }}>개인정보처리방침</Link>
            <Link href="/login" style={{ color: "inherit" }}>로그인</Link>
          </div>
          <div className="row" style={{ ["--gap" as string]: "4px 14px", fontSize: 12 }}>
            {companyLines().map(([k, v]) => <span key={k}>{k} {v}</span>)}
          </div>
          <span style={{ fontSize: 12 }}>© 2026 {COMPANY.name || COMPANY.brand}</span>
        </div>
      </footer>
    </div>
  );
}
