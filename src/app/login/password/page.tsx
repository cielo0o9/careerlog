"use client";

import Link from "next/link";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { Field, Icon3D } from "@/components/ui";
import { sendPasswordReset } from "@/lib/auth";

export default function PasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function send() {
    setErr("");
    setBusy(true);
    const r = await sendPasswordReset(email);
    setBusy(false);
    if (r && !r.ok) return setErr(r.message);
    setSent(true);
  }
  return (
    <AuthShell>
      <section className="card stack" style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: 32 }}>
        <Link href="/login" className="small" style={{ fontWeight: 600, textDecoration: "none" }}>← 로그인으로</Link>
        <h1 className="h-page">비밀번호 찾기</h1>
        <p className="muted">가입한 이메일로 비밀번호 재설정 링크를 보내드려요.</p>
        <Field label="이메일" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
        <button className="btn btn-primary block" disabled={!email.includes("@") || busy} onClick={send}>재설정 링크 보내기</button>
        {err && <div className="notice warn small">{err}</div>}
        {sent && <div className="notice ok"><Icon3D name="doc" size={32} />메일을 보냈어요. 메일함의 링크를 눌러주세요.</div>}
        <Link href="/login" className="btn btn-secondary block">로그인으로 돌아가기</Link>
      </section>
    </AuthShell>
  );
}
