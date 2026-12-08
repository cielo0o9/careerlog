"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import AuthShell from "@/components/AuthShell";
import { Icon, Icon3D } from "@/components/ui";

const KEY = "careerlog:import";

export default function ImportPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"resume" | "ai" | "manual">("resume");
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [steps, setSteps] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  async function next() {
    if (mode === "ai") return router.push("/record");
    if (mode === "manual") return router.push("/home");
    if (!file) return inputRef.current?.click();
    setState("loading");
    const timer = setInterval(() => setSteps((s) => Math.min(3, s + 1)), 900);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/ai/resume", { method: "POST", body: fd });
      if (!res.ok) throw new Error();
      sessionStorage.setItem(KEY, JSON.stringify(await res.json()));
      router.push("/onboarding/review");
    } catch {
      setState("error");
    } finally {
      clearInterval(timer);
    }
  }

  const Opt = ({ k, icon, title, sub }: { k: typeof mode; icon: string; title: string; sub: string }) => (
    <button type="button" className={`select-card ${mode === k ? "on" : ""}`} onClick={() => setMode(k)} aria-pressed={mode === k} style={{ flex: "1 1 220px", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
      <Icon3D name={icon} size={40} /><b>{title}</b><span className="small muted" style={{ fontWeight: 500 }}>{sub}</span>
    </button>
  );

  return (
    <AuthShell step={2}>
      <div className="stack" style={{ ["--gap" as string]: "8px" }}>
        <h1 className="h-page">어떤 방법으로 시작할까요?</h1>
        <p className="muted">이력서를 올리면 경험을 자동으로 찾아 정리해요.</p>
      </div>
      <div className="row" style={{ ["--gap" as string]: "12px", alignItems: "stretch" }}>
        <Opt k="resume" icon="doc" title="이력서 업로드" sub="PDF, DOCX, TXT에서 자동으로" />
        <Opt k="ai" icon="spark" title="AI 질문에 답하기" sub="질문 5개면 첫 기록 완성" />
        <Opt k="manual" icon="pen" title="나중에 할게요" sub="샘플 기록으로 둘러보기" />
      </div>
      {mode === "resume" && (
        <label style={{ border: "2px dashed #C7C9F5", background: "#FAFAFF", borderRadius: 22, padding: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", cursor: "pointer" }}>
          <input ref={inputRef} type="file" accept=".pdf,.txt,.md,.docx" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Icon3D name="doc" size={56} />
          <b>{file ? file.name : "이력서 파일을 끌어오거나 눌러서 선택"}</b>
          <span className="small muted">{file ? `${(file.size / 1024 / 1024).toFixed(1)}MB` : "PDF 권장 · 10MB 이하"}</span>
          {state === "loading" && (
            <div className="stack small" style={{ ["--gap" as string]: "6px", alignItems: "flex-start" }}>
              {["파일 읽기", "경험 찾기", "문제·행동·성과로 정리"].map((t, i) => (
                <span key={t} className="row" style={{ ["--gap" as string]: "8px", color: i < steps ? "#059669" : "var(--muted)", fontWeight: 700 }}>
                  <Icon name="check" size={14} color={i < steps ? "#059669" : "#D1D5DB"} stroke={3} />{t}
                </span>
              ))}
            </div>
          )}
          {state === "error" && <span className="small" style={{ color: "var(--red)", fontWeight: 700 }}>파일을 읽지 못했어요. PDF로 다시 올리거나 AI 질문으로 시작해 주세요.</span>}
        </label>
      )}
      <div className="row between">
        <Link href="/onboarding/role" className="btn btn-secondary">이전</Link>
        <button className="btn btn-primary" onClick={next} disabled={state === "loading"}>
          {state === "loading" ? "분석 중..." : mode === "resume" && !file ? "파일 선택" : "다음"}
        </button>
      </div>
    </AuthShell>
  );
}
