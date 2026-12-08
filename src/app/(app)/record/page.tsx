"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { OrganizedRecord } from "@/lib/types";
import { Icon, Icon3D, PageHeader, Toast, Typing } from "@/components/ui";

const QUESTIONS = [
  "이번 주에 가장 의미 있었던 일은 뭐였나요?",
  "왜 그 일을 하게 됐나요? 어떤 문제가 있었나요?",
  "구체적으로 무엇을 했나요?",
  "결과는 어땠나요? 숫자로 말할 수 있으면 더 좋아요.",
  "내 역할은 무엇이었나요? 함께한 사람이 있었나요?",
];
const EXAMPLES = ["결제 화면을 개편했어요", "결제 단계 이탈이 늘어서요", "입력 단계를 줄이고 UI를 바꿨어요", "이탈률이 12%p 줄었어요", "리드 디자이너, 개발자 2명과 함께"];
const PAR = [["problem", "문제"], ["action", "행동"], ["result", "성과"]] as const;

type Msg = { from: "bot" | "me"; text: string };
type Result = OrganizedRecord & { source?: string };

export default function RecordPage() {
  const router = useRouter();
  const { data, upsertRecord } = useStore();
  const [answers, setAnswers] = useState<string[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: QUESTIONS[0] }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [editing, setEditing] = useState(false);
  const [askedFollowUp, setAskedFollowUp] = useState(false);
  const [toast, setToast] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const step = answers.length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, result, thinking, loading]);

  function flash(t: string) {
    setToast("");
    setTimeout(() => setToast(t), 10);
  }

  function botSay(text: string) {
    setThinking(true);
    setTimeout(() => { setThinking(false); setMsgs((m) => [...m, { from: "bot", text }]); }, 650);
  }

  async function organize(all: string[]) {
    setLoading(true);
    const res = await fetch("/api/ai/organize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: data.profile.role, answers: all }) });
    if (!res.ok) {
      setLoading(false);
      flash(res.status === 429 ? "오늘 AI 사용 횟수를 다 썼어요" : "정리하지 못했어요. 다시 보내주세요");
      return;
    }
    const out = (await res.json()) as Result;
    setLoading(false);
    if (out.missing?.includes("성과 수치") && out.follow_up_question && !askedFollowUp) {
      setAskedFollowUp(true);
      botSay(out.follow_up_question);
      return;
    }
    setResult(out);
  }

  function send(textArg?: string) {
    const text = (textArg ?? input).trim();
    if (!text && step < QUESTIONS.length && textArg === undefined) return;
    setInput("");
    const value = text || "(건너뜀)";
    setMsgs((m) => [...m, { from: "me", text: value }]);
    if (askedFollowUp && step >= QUESTIONS.length) {
      const all = [...answers];
      all[3] = `${all[3]} ${value}`.trim();
      setAnswers(all);
      void organize(all);
      return;
    }
    const all = [...answers, value];
    setAnswers(all);
    if (all.length < QUESTIONS.length) botSay(QUESTIONS[all.length]);
    else void organize(all);
  }

  function saveRecord() {
    if (!result) return;
    const id = uid();
    upsertRecord({
      id, title: result.title || "새 기록", period: result.period, role: result.role, category: result.category,
      problem: result.problem, action: result.action, result: result.result, skills: result.skills, createdAt: new Date().toISOString(),
    });
    router.push(`/records/${id}?saved=1`);
  }

  const asked = Math.min(step + 1, QUESTIONS.length);
  const progress = result ? 100 : Math.round((step / QUESTIONS.length) * 100);
  const busy = thinking || loading;

  return (
    <div className="narrow stack" style={{ ["--gap" as string]: "16px" }}>
      <PageHeader title="이번 주 기록" sub="AI 질문에 답하면 문제·행동·성과로 정리돼요" back={{ href: "/home", label: "홈" }}
        mobileRight={result ? <button className="text-btn" style={{ fontSize: 14 }} onClick={saveRecord}>완료</button> : null} />

      <div className="row nowrap" style={{ ["--gap" as string]: "10px" }}>
        <span className="row nowrap" style={{ ["--gap" as string]: "4px", color: "var(--p)", fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
          <Icon name="spark" size={16} />AI 기록 도우미
        </span>
        <span className="t-cap muted" style={{ flexShrink: 0 }}>{result ? "정리 완료" : `질문 ${asked} / ${QUESTIONS.length}`}</span>
        <div className="bar grow" style={{ height: 6 }}><span style={{ width: `${progress}%` }} /></div>
      </div>

      <div className="stack" style={{ ["--gap" as string]: "10px" }} aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className="rise" style={{
            alignSelf: m.from === "bot" ? "flex-start" : "flex-end", maxWidth: "82%", padding: "12px 16px", fontSize: 14, lineHeight: 1.55,
            background: m.from === "bot" ? "var(--surface)" : "var(--p)", color: m.from === "bot" ? "var(--text)" : "#fff",
            borderRadius: m.from === "bot" ? "20px 20px 20px 6px" : "20px 20px 6px 20px",
            boxShadow: m.from === "bot" ? "var(--sh-1)" : "var(--sh-p)",
          }}>{m.text}</div>
        ))}
        {thinking && (
          <div className="rise" style={{ alignSelf: "flex-start", padding: "12px 16px", background: "var(--surface)", borderRadius: "20px 20px 20px 6px", boxShadow: "var(--sh-1)" }}><Typing /></div>
        )}
      </div>

      {!result && !busy && step < QUESTIONS.length && (
        <div className="row" style={{ ["--gap" as string]: "8px" }}>
          <button className="chip sm" onClick={() => send(EXAMPLES[step])}><Icon name="spark" size={14} />예시로 답하기</button>
          {step >= 3 && <button className="chip sm" onClick={() => send("")}>나중에 할게요</button>}
        </div>
      )}

      {loading && (
        <section className="card rise stack" style={{ ["--gap" as string]: "12px" }}>
          <div className="row nowrap" style={{ ["--gap" as string]: "8px" }}><b>AI가 기록을 정리하고 있어요</b><Typing /></div>
          <div className="skeleton" style={{ height: 18, width: "60%" }} />
          {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 14, width: `${88 - i * 12}%` }} />)}
        </section>
      )}

      {result && (
        <section className="card rise stack" style={{ ["--gap" as string]: "14px" }}>
          <div className="sec-head">
            <span className="row nowrap" style={{ ["--gap" as string]: "8px" }}><Icon3D name="spark" size={26} /><h2 className="h-sec">AI가 정리한 기록</h2></span>
            <button className="text-btn" onClick={() => setEditing(!editing)}>{editing ? "완료" : "수정"}</button>
          </div>
          {editing ? (
            <input aria-label="제목" value={result.title} onChange={(e) => setResult({ ...result, title: e.target.value })}
              style={{ fontSize: 15, fontWeight: 700, border: 0, borderBottom: "1.5px solid var(--p)", outline: "none", padding: "4px 0", color: "var(--text)" }} />
          ) : <b className="t-lead">{result.title}</b>}
          <div className="stack" style={{ ["--gap" as string]: "10px" }}>
            {PAR.map(([k, label]) => (
              <div key={k} className="row nowrap" style={{ alignItems: "flex-start", ["--gap" as string]: "14px", fontSize: 13, lineHeight: 1.6 }}>
                <b style={{ color: "var(--p)", width: 28, flexShrink: 0 }}>{label}</b>
                {editing ? (
                  <textarea aria-label={label} rows={2} value={result[k]} onChange={(e) => setResult({ ...result, [k]: e.target.value })}
                    style={{ flex: 1, border: 0, background: "var(--surface-2)", borderRadius: 10, padding: "8px 10px", fontSize: 13, outline: "none", resize: "none", color: "var(--text)" }} />
                ) : <span className="sub grow">{result[k] || <span className="muted">비어 있어요</span>}</span>}
              </div>
            ))}
          </div>
          <div className="row" style={{ ["--gap" as string]: "6px" }}>{result.skills.map((s) => <span className="tag" key={s}>#{s}</span>)}</div>
          {result.source === "sample" && <div className="notice warn small">지금은 예시로 정리한 결과예요. 정식 버전에서는 AI가 답변을 직접 읽고 정리해요.</div>}
        </section>
      )}
      <div ref={endRef} />

      <div className="mob-bottom no-print">
        {result ? (
          <button className="btn btn-primary block" onClick={saveRecord}><Icon name="check" size={18} color="#fff" stroke={2.6} />보관함에 저장</button>
        ) : (
          <form className="row nowrap" style={{ ["--gap" as string]: "10px" }} onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label className="inputbar grow">
              <input aria-label="답변 입력" value={input} onChange={(e) => setInput(e.target.value)} disabled={busy}
                placeholder={busy ? "잠시만요…" : "답변을 입력하세요"} />
              <button type="button" className="iconbtn ghost" aria-label="음성 입력" style={{ width: 40, height: 40 }} onClick={() => flash("음성 입력은 곧 열려요")}>
                <Icon name="mic" size={20} color="var(--text-3)" />
              </button>
            </label>
            <button type="submit" className="iconbtn primary" aria-label="보내기" style={{ width: 52, height: 52 }} disabled={busy || !input.trim()}>
              <Icon name="send" size={20} color="#fff" />
            </button>
          </form>
        )}
      </div>
      {toast && <Toast key={toast}>{toast}</Toast>}
    </div>
  );
}
