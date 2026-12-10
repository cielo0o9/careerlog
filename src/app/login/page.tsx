"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signInWith, signInWithEmail } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { Field, Icon, Icon3D, Mark } from "@/components/ui";

/**
 * 로그인
 * - Supabase 연결 시: 카카오·구글은 해당 사이트로 갔다가 /auth/callback 으로 돌아오고, 이메일은 로그인 또는 가입
 * - 연결 전(미리보기): 누르면 바로 로그인된 것으로 처리
 */
export default function LoginPage() {
  const router = useRouter();
  const { data, update, session, ready, signOut } = useStore();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "warn" | "ok"; text: string } | null>(null);
  // 이 화면에서 로그인했을 때만 바로 이동해요. 이미 로그인된 채로 들어오면 안내를 보여줘요.
  const [justLoggedIn, setJustLoggedIn] = useState(false);
  const next = data.profile.onboarded ? "/home" : "/onboarding/role";

  useEffect(() => {
    if (ready && session && justLoggedIn) router.replace(next);
  }, [ready, session, justLoggedIn, next, router]);

  function demoLogin() {
    update((d) => ({ ...d, profile: { ...d.profile, loggedIn: true, email: email || d.profile.email } }));
    router.push(data.profile.onboarded ? "/home" : "/onboarding/role");
  }

  async function social(provider: "kakao" | "google") {
    setMsg(null);
    setBusy(true);
    const r = await signInWith(provider);
    if (r === null) return demoLogin();
    if (!r.ok) { setBusy(false); setMsg({ tone: "warn", text: r.message }); }
  }

  async function login() {
    setMsg(null);
    if (!email.includes("@")) return setMsg({ tone: "warn", text: "이메일을 확인해 주세요." });
    setBusy(true);
    const r = await signInWithEmail(email, pw);
    setBusy(false);
    if (r === null) return demoLogin();
    if (!r.ok) return setMsg({ tone: "warn", text: r.message });
    if (r.needsConfirm) return setMsg({ tone: "ok", text: `${email} 로 인증 메일을 보냈어요. 메일의 링크를 누르면 시작돼요.` });
    setJustLoggedIn(true); // 로그인 성공 → 위 useEffect 가 이동시켜요
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#fff" }}>
      <div className="desk-only" style={{ flex: "1 1 480px", minHeight: 360, position: "relative", overflow: "hidden" }}>
        <img src="/photos/onboard.jpg" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(49,40,180,.25), rgba(20,16,80,.85))" }} />
        <div className="row" style={{ position: "absolute", left: 40, top: 48, background: "#fff", borderRadius: 16, padding: "8px 14px 8px 8px", fontWeight: 700, fontSize: 13, boxShadow: "0 16px 30px -14px rgba(10,8,60,.5)", flexWrap: "nowrap" }}>
          <Icon3D name="spark" size={30} />문제 · 행동 · 성과
        </div>
        <div className="stack" style={{ position: "absolute", left: 40, right: 40, bottom: 48, color: "#fff", ["--gap" as string]: "12px" }}>
          <h1 style={{ fontSize: "clamp(28px, 3.4vw, 42px)", fontWeight: 700, lineHeight: 1.25, letterSpacing: -1 }}>기록만 하세요.<br />포트폴리오는 핏폴리오가.</h1>
          <p style={{ opacity: 0.88 }}>AI 질문에 답하면 경력이 정리되고, 공고 하나면 맞춤 포트폴리오가 완성돼요.</p>
        </div>
      </div>
      <div style={{ flex: "1 1 420px", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div className="stack" style={{ width: "100%", maxWidth: 400, ["--gap" as string]: "12px" }}>
          <Mark size={40} />
          <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }}>핏폴리오 시작하기</h2>
          <Link href="/welcome" className="small mobile-block" style={{ fontWeight: 600, textDecoration: "none" }}>처음이세요? 핏폴리오 소개 보기</Link>
          <p className="muted" style={{ marginBottom: 8 }}>경력 기록부터 맞춤 포트폴리오까지 한 곳에서</p>
          {ready && session && !justLoggedIn && (
            <div className="card stack" style={{ ["--gap" as string]: "10px", padding: 16 }}>
              <p className="small"><b>{session.user?.email || "이 계정"}</b>으로 로그인돼 있어요.</p>
              <div className="row" style={{ flexWrap: "nowrap" }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => router.replace(next)}>이어서 하기</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} disabled={busy} onClick={async () => { setBusy(true); await signOut(); setBusy(false); }}>다른 계정으로</button>
              </div>
            </div>
          )}
          <button className="btn btn-kakao block" disabled={busy} onClick={() => social("kakao")}>카카오로 계속하기</button>
          <button className="btn btn-secondary block" disabled={busy} onClick={() => social("google")}>Google로 계속하기</button>
          <div className="row small" style={{ color: "#9CA3AF", flexWrap: "nowrap", margin: "6px 0" }}>
            <span style={{ flex: 1, height: 1, background: "var(--line)" }} />또는 이메일<span style={{ flex: 1, height: 1, background: "var(--line)" }} />
          </div>
          <form className="stack" style={{ ["--gap" as string]: "12px" }} onSubmit={(e) => { e.preventDefault(); login(); }}>
            <Field label="이메일" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <Field label="비밀번호" type="password" value={pw} onChange={setPw} placeholder="8자 이상" />
            <div className="row" style={{ justifyContent: "flex-end" }}><Link href="/login/password" className="small" style={{ fontWeight: 600, textDecoration: "none" }}>비밀번호 찾기</Link></div>
            {msg && <div className={`notice ${msg.tone} small`}>{msg.text}</div>}
            <button className="btn btn-primary block" type="submit" disabled={busy}>{busy ? <span className="spin" /> : "계속하기"}</button>
            <span className="t-cap muted center">처음이면 이 이메일로 바로 가입돼요</span>
          </form>
          <div className="notice info small" style={{ justifyContent: "center" }}><Icon name="lock" size={16} />입력한 경력은 AI 학습에 쓰지 않아요</div>
          <p className="small center" style={{ color: "#9CA3AF" }}>계속하면 <Link href="/terms" style={{ color: "inherit" }}>이용약관</Link>과 <Link href="/terms?tab=privacy" style={{ color: "inherit" }}>개인정보처리방침</Link>에 동의하게 됩니다.</p>
        </div>
      </div>
    </div>
  );
}
