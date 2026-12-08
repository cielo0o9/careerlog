"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import { Field } from "@/components/ui";
import { updatePassword } from "@/lib/auth";

/** 비밀번호 재설정 메일의 링크로 들어오는 화면 */
export default function ResetPage() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setErr("");
    if (pw !== pw2) return setErr("두 비밀번호가 달라요.");
    setBusy(true);
    const r = await updatePassword(pw);
    setBusy(false);
    if (r && !r.ok) return setErr(r.message);
    router.replace("/home");
  }

  return (
    <AuthShell>
      <section className="card stack" style={{ maxWidth: 460, width: "100%", margin: "0 auto", padding: 32 }}>
        <h1 className="h-page">새 비밀번호</h1>
        <p className="muted">8자 이상으로 정해주세요.</p>
        <Field label="새 비밀번호" type="password" value={pw} onChange={setPw} placeholder="8자 이상" />
        <Field label="한 번 더" type="password" value={pw2} onChange={setPw2} placeholder="같은 비밀번호" />
        {err && <div className="notice warn small">{err}</div>}
        <button className="btn btn-primary block" disabled={busy || pw.length < 8} onClick={save}>바꾸기</button>
        <Link href="/login" className="btn btn-secondary block">로그인으로</Link>
      </section>
    </AuthShell>
  );
}
