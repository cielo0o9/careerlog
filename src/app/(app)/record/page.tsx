"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { OrganizedRecord } from "@/lib/types";
import { Chip, Icon, Icon3D, PageHeader } from "@/components/ui";

const QUESTIONS = [
  "이번 주에 가장 의미 있었던 일은 뭐였나요?",
  "왜 그 일을 하게 됐나요? 어떤 문제가 있었나요?",
  "구체적으로 무엇을 했나요?",
  "결과는 어땠나요? 숫자로 말할 수 있으면 더 좋아요.",
  "내 역할은 무엇이었나요? 함께한 사람이 있었나요?",
];
const EXAMPLES = ["결제 화면을 개편했어요", "결제 단계 이탈이 늘어서요", "입력 단계를 줄이고 UI를 바꿨어요", "이탈률이 12%p 줄었어요", "리드 디자이너, 개발자 2명과 함께"];

type Msg = { from: "bot" | "me"; text: string };

export default function RecordPage() {
  const router = useRouter();
  const { data, upsertRecord } = useStore();
  const [answers, setAnswers] = useState<string[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: QUESTIONS[0] }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(OrganizedRecord & { source?: string }) | null>(null);
  const [askedFollowUp, setAskedFollowUp] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const step = answers.length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, result]);

  async function organize(all: string[]) {
    setLoading(true);
    const res = await fetch("/api/ai/organize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: data.profile.role, answers: all }) });
    const out = (await res.json()) as OrganizedRecord & { source?: string };
    setLoading(false);
    if (out.missing?.includes("성과 수치") && out.follow_up_question && !askedFollowUp) {
      setAskedFollowUp(true);
      setMsgs((m) => [...m, { from: "bot", text: out.follow_up_question }]);
      setResult(null);
      return;
    }
    setResult(out);
    setMsgs((m) => [...m, { from: "bot", text: "정리했어요! 확인하고 저장해 주세요." }]);
  }

  function send(textArg?: string) {
    const text = (textArg ?? input).trim();
    if (!text && step < QUESTIONS.length) return;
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
    if (all.length < QUESTIONS.length) {
      setTimeout(() => setMsgs((m) => [...m, { from: "bot", text: QUESTIONS[all.length] }]), 250);
    } else {
      void organize(all);
    }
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

  const progress = Math.min(100, Math.round((step / QUESTIONS.length) * 100));

  return (
    <>
      <PageHeader title="이번 주 기록" sub="AI 질문에 답하면 문제·행동·성과로 정리돼요" back={{ href: "/home", label: "홈" }} />
      <div className="cols">
        <section className="card main-col" style={{ gap: 14 }}>
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <Icon3D name="spark" size={30} />
            <b>AI 기록 도우미</b>
            <span className="small muted" style={{ whiteSpace: "nowrap" }}>질문 {Math.min(step + 1, QUESTIONS.length)} / {QUESTIONS.length}</span>
            <div className="bar grow"><span style={{ width: `${progress}%` }} /></div>
          </div>
          <div className="stack" style={{ ["--gap" as string]: "12px", maxHeight: 460, overflowY: "auto", paddingRight: 4 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.from === "bot" ? "flex-start" : "flex-end", maxWidth: "80%", padding: "12px 15px", fontSize: 15, lineHeight: 1.55,
                background: m.from === "bot" ? "#F5F6FA" : "var(--p)", color: m.from === "bot" ? "var(--d)" : "#fff",
                borderRadius: m.from === "bot" ? "18px 18px 18px 6px" : "18px 18px 6px 18px",
              }}>{m.text}</div>
            ))}
            {loading && <div className="small muted">AI가 정리하고 있어요...</div>}
            <div ref={endRef} />
          </div>
          {!result && !loading && (
            <>
              <div className="row" style={{ ["--gap" as string]: "8px" }}>
                {step < QUESTIONS.length && <Chip small onClick={() => send(EXAMPLES[step])}>예시로 답하기</Chip>}
                {step >= 3 && <Chip small onClick={() => send("")}>건너뛰기</Chip>}
              </div>
              <form className="row" style={{ flexWrap: "nowrap", ["--gap" as string]: "10px" }} onSubmit={(e) => { e.preventDefault(); send(); }}>
                <label className="grow" style={{ height: 52, borderRadius: 999, background: "#F5F6FA", display: "flex", alignItems: "center", padding: "0 18px" }}>
                  <input aria-label="답변 입력" value={input} onChange={(e) => setInput(e.target.value)} placeholder="답변을 입력하세요"
                    style={{ border: 0, outline: "none", background: "transparent", fontSize: 15, width: "100%" }} />
                </label>
                <button type="submit" className="iconbtn" aria-label="보내기" style={{ width: 52, height: 52, background: "var(--p)", border: 0 }}><Icon name="send" size={20} color="#fff" /></button>
              </form>
            </>
          )}
        </section>

        <section className="card side-col" style={{ gap: 12 }}>
          <h2 className="h-sec">AI가 정리한 기록</h2>
          {result ? (
            <>
              <b style={{ fontSize: 18 }}>{result.title}</b>
              {(["problem", "action", "result"] as const).map((k) => (
                <div key={k} className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start", fontSize: 14 }}>
                  <b style={{ color: "var(--p)", width: 36, flexShrink: 0 }}>{{ problem: "문제", action: "행동", result: "성과" }[k]}</b>
                  <span>{result[k] || <span className="muted">비어 있어요</span>}</span>
                </div>
              ))}
              <div className="row" style={{ ["--gap" as string]: "6px" }}>{result.skills.map((s) => <span className="tag" key={s}>#{s}</span>)}</div>
              {result.source === "sample" && <div className="notice warn small">API 키가 없어서 샘플 정리 결과예요. 키를 넣으면 Claude가 정리해요.</div>}
              <button className="btn btn-primary block" onClick={saveRecord}><Icon name="check" size={18} color="#fff" />보관함에 저장</button>
            </>
          ) : (
            <div className="stack muted small" style={{ alignItems: "center", padding: "30px 0" }}>
              <Icon3D name="doc" size={56} />
              질문에 모두 답하면 여기에 정리돼요
            </div>
          )}
        </section>
      </div>
    </>
  );
}
