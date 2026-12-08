"use client";

import { useState } from "react";

export default function WaitlistForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setState("loading");
    const res = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    setState(res.ok ? "done" : "error");
  }

  if (state === "done") {
    return <p style={{ fontWeight: 700, fontSize: 14, color: dark ? "#fff" : "var(--p)" }}>신청 완료! 출시 소식을 가장 먼저 보내드릴게요.</p>;
  }
  return (
    <form onSubmit={submit} className="row" style={{ ["--gap" as string]: "10px", maxWidth: 480 }}>
      <label style={{ flex: "1 1 240px", height: 56, borderRadius: 16, background: dark ? "rgba(255,255,255,.12)" : "#fff", border: `1px solid ${dark ? "rgba(255,255,255,.3)" : "var(--line)"}`, display: "flex", alignItems: "center", padding: "0 18px" }}>
        <input type="email" required aria-label="이메일" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="이메일 주소"
          style={{ border: 0, outline: "none", background: "transparent", fontSize: 14, width: "100%", color: dark ? "#fff" : "var(--d)" }} />
      </label>
      <button className="btn" disabled={state === "loading"} style={{ height: 56, background: dark ? "#fff" : "var(--p)", color: dark ? "var(--p)" : "#fff" }}>
        {state === "loading" ? "신청 중..." : "사전 신청하기"}
      </button>
      {state === "error" && <span className="small" style={{ color: dark ? "#FECACA" : "var(--red)", width: "100%" }}>신청이 저장되지 않았어요. 잠시 후 다시 시도해 주세요.</span>}
    </form>
  );
}
