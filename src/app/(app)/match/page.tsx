"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { JobAnalysis, Portfolio, SkillMatch } from "@/lib/types";
import { Check, Icon, Icon3D, MobileIconLink, PageHeader, Ring, SecHead, SkillBar, dateKo } from "@/components/ui";

type MatchOut = {
  match_score: number;
  skills: { skill: string; score: number; record_ids: string[] }[];
  selected_records: string[];
  gaps: string[];
  portfolio: { headline: string; summary: string; key_metrics: { value: string; label: string }[] };
  source?: string;
};

const STAGES = ["공고를 읽고 있어요", "요구 역량을 뽑고 있어요", "내 기록과 비교하고 있어요"];
const HOW = [
  { icon: "link", t: "공고 넣기", s: "링크나 본문을 붙여넣어요" },
  { icon: "target", t: "역량 매칭", s: "요구 역량과 내 기록을 비교해요" },
  { icon: "doc", t: "포트폴리오 완성", s: "맞는 경험만 골라 정리해요" },
];

export default function MatchPage() {
  const router = useRouter();
  const { data, addJob, upsertPortfolio } = useStore();
  const [input, setInput] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [job, setJob] = useState<JobAnalysis | null>(null);
  const [match, setMatch] = useState<MatchOut | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const tooFew = data.records.length < 2;

  useEffect(() => {
    if (state !== "loading") return;
    setStage(0);
    const t = setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 1100);
    return () => clearInterval(t);
  }, [state]);

  async function analyze() {
    setError("");
    setState("loading");
    const res = await fetch("/api/ai/job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });
    if (!res.ok) {
      const { error } = await res.json();
      setError(error === "limit" ? "오늘 AI 사용 횟수를 다 썼어요. 내일 다시 해주세요." : error === "link_unreadable" ? "이 링크는 읽을 수 없어요. 공고 본문을 복사해서 붙여넣어 주세요." : "공고 내용이 너무 짧아요. 자격 요건이 보이도록 더 붙여넣어 주세요.");
      setState("idle");
      return;
    }
    const j = await res.json();
    const jobA: JobAnalysis = {
      id: uid(), company: j.company || "", position: j.position || "지원 직무", experienceYears: j.experience_years || "",
      required: j.required || [], preferred: j.preferred || [], keywords: j.keywords || [], source: input.slice(0, 200), createdAt: new Date().toISOString(),
    };
    addJob(jobA);
    setJob(jobA);
    const mr = await fetch("/api/ai/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job: jobA, profile: data.profile, records: data.records }) });
    if (!mr.ok) {
      setError(mr.status === 429 ? "오늘 AI 사용 횟수를 다 썼어요. 내일 다시 해주세요." : "비교하지 못했어요. 잠시 후 다시 해주세요.");
      setState("idle");
      return;
    }
    const m = (await mr.json()) as MatchOut;
    setMatch(m);
    setPicked(m.selected_records);
    setState("done");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function create() {
    if (!job || !match) return;
    const recs = data.records.filter((r) => picked.includes(r.id));
    const p: Portfolio = {
      id: uid(), jobId: job.id, company: job.company, position: job.position, matchScore: match.match_score,
      skills: match.skills.map((s): SkillMatch => ({ skill: s.skill, score: s.score, recordIds: s.record_ids })), gaps: match.gaps,
      selectedRecordIds: picked, headline: match.portfolio.headline, summary: match.portfolio.summary, keyMetrics: match.portfolio.key_metrics,
      template: "케이스 스터디", paid: false, cover: recs.find((r) => r.photo)?.photo, createdAt: new Date().toISOString(),
    };
    upsertPortfolio(p);
    router.push(`/portfolios/${p.id}`);
  }

  const long = state !== "done" && (input.length > 40 || input.includes("\n"));
  const canGo = state !== "loading" && input.trim().length >= 5;

  return (
    <>
      <PageHeader title="공고 맞춤 포트폴리오" mobileTitle="공고 매칭" sub="공고의 요구 역량과 내 기록을 비교해요"
        mobileRight={<MobileIconLink href="/jobs" icon="doc" label="분석한 공고" />}
        actions={<Link href="/jobs" className="btn btn-secondary sm">분석한 공고</Link>} />

      <form className="card" style={{ padding: "8px 8px 8px 16px", display: "flex", alignItems: long ? "flex-end" : "center", gap: 10, borderRadius: 18 }}
        onSubmit={(e) => { e.preventDefault(); if (canGo) void analyze(); }}>
        <span style={{ alignSelf: long ? "flex-start" : "center", paddingTop: long ? 10 : 0 }}><Icon name="link" size={20} color="var(--text-3)" /></span>
        <textarea aria-label="채용공고 링크 또는 본문" value={input} onChange={(e) => setInput(e.target.value)} rows={long ? 5 : 1}
          placeholder="채용공고 링크나 본문을 붙여넣으세요"
          style={{ flex: 1, border: 0, outline: "none", resize: "none", fontSize: 14, lineHeight: "24px", padding: "8px 0", background: "transparent", color: "var(--text)", minWidth: 0, ...(long ? {} : { height: 24, padding: 0, margin: "8px 0", overflow: "hidden" }) }} />
        <button type="submit" className="btn sm pill btn-primary" disabled={!canGo} style={{ flexShrink: 0, boxShadow: "none" }}>
          {state === "loading" ? <span className="spin" /> : "분석"}
        </button>
      </form>
      {error && <div className="notice warn small rise">{error}</div>}
      {tooFew && state === "idle" && (
        <div className="notice warn"><Icon3D name="spark" size={26} /><span className="grow">기록이 2개 이상이면 매칭이 정확해져요.</span><Link href="/record" className="text-btn">기록하기</Link></div>
      )}

      {state === "idle" && (
        <>
          <section className="card stack" style={{ ["--gap" as string]: "14px" }}>
            <SecHead title="이렇게 만들어져요" />
            {HOW.map((h, i) => (
              <div key={h.t} className="row nowrap" style={{ ["--gap" as string]: "14px" }}>
                <span style={{ width: 48, height: 48, borderRadius: 14, background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon3D name={h.icon} size={32} /></span>
                <span className="stack grow" style={{ ["--gap" as string]: "0px" }}>
                  <b style={{ fontSize: 14 }}><span style={{ color: "var(--p)", marginRight: 6 }}>{i + 1}</span>{h.t}</b>
                  <span className="t-sm muted">{h.s}</span>
                </span>
              </div>
            ))}
          </section>
          {data.jobs.length > 0 && (
            <section className="card stack" style={{ ["--gap" as string]: "0px" }}>
              <SecHead title="최근 분석한 공고" right={<Link href="/jobs">전체 보기</Link>} />
              <div className="divided" style={{ marginTop: 6 }}>
                {data.jobs.slice(0, 3).map((j) => (
                  <Link key={j.id} href="/jobs" className="list-row tap">
                    <span className="thumb" style={{ width: 44, height: 44, borderRadius: 12, fontWeight: 700, color: "var(--p)", background: "var(--p-soft)" }}>{(j.company || j.position).slice(0, 1)}</span>
                    <span className="lr-body"><span className="lr-title ellipsis">{j.position}</span><span className="lr-sub">{j.company || "회사명 미확인"} · {dateKo(j.createdAt)}</span></span>
                    <Icon name="right" size={16} color="#C4C7D4" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {state === "loading" && (
        <section className="card stack rise" style={{ ["--gap" as string]: "16px", alignItems: "center", padding: "32px 20px" }}>
          <div style={{ animation: "blink 1.6s infinite" }}><Icon3D name="target" size={64} /></div>
          <b className="t-lead">{STAGES[stage]}</b>
          <div className="stack" style={{ ["--gap" as string]: "10px", width: "100%", maxWidth: 280 }}>
            {STAGES.map((s, i) => (
              <div key={s} className="row nowrap" style={{ ["--gap" as string]: "10px", fontSize: 13, color: i <= stage ? "var(--text)" : "var(--text-3)", transition: "color .3s" }}>
                <Check on={i < stage} />{s}
              </div>
            ))}
          </div>
        </section>
      )}

      {state === "done" && job && match && (
        <div className="cols">
          <div className="main-col">
            <section className="card flush rise">
              <div style={{ position: "relative", height: 150 }}>
                <img src="/photos/office.jpg" alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
              <div className="row nowrap" style={{ padding: "0 18px 18px", ["--gap" as string]: "12px", alignItems: "flex-end", marginTop: -28, position: "relative" }}>
                <span style={{ width: 56, height: 56, borderRadius: 16, background: "#fff", boxShadow: "var(--sh-1)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 17, color: "var(--p)", flexShrink: 0 }}>
                  {(job.company || job.position).slice(0, 1)}
                </span>
                <div className="grow stack" style={{ ["--gap" as string]: "2px", paddingBottom: 2 }}>
                  <span className="t-cap muted ellipsis">{job.company || "회사명 미확인"}{job.experienceYears ? ` · ${job.experienceYears}` : ""}</span>
                  <b className="t-lead ellipsis">{job.position}</b>
                </div>
                <div style={{ background: "#fff", borderRadius: "50%", padding: 4, boxShadow: "var(--sh-1)", marginBottom: -4 }}>
                  <Ring pct={match.match_score} size={76} stroke={7} />
                </div>
              </div>
            </section>
            <section className="card stack rise" style={{ ["--gap" as string]: "16px" }}>
              <SecHead title="요구 역량 매칭" right={<span className="t-cap muted">{match.skills.filter((s) => s.score >= 60).length} / {match.skills.length} 충족</span>} />
              {match.skills.map((s) => <SkillBar key={s.skill} skill={s.skill} score={s.score} />)}
              {match.source === "sample" && <div className="notice warn small">지금은 예시로 분석한 결과예요. 정식 버전에서는 AI가 공고를 직접 읽어요.</div>}
            </section>
          </div>
          <div className="side-col">
            <section className="card stack rise" style={{ ["--gap" as string]: "4px" }}>
              <SecHead title="추천 경험" right={<span className="t-cap muted">{picked.length}개 선택됨</span>} />
              <div style={{ marginTop: 6 }}>
                {data.records.map((r) => {
                  const on = picked.includes(r.id);
                  const rec = match.selected_records.includes(r.id);
                  return (
                    <button key={r.id} type="button" className="list-row tap" style={{ width: "100%", border: 0, background: "none", cursor: "pointer", textAlign: "left", padding: "10px 0" }}
                      aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== r.id) : [...picked, r.id])}>
                      <Check on={on} />
                      <span className="lr-body"><span className="lr-title ellipsis" style={{ fontWeight: on ? 700 : 500 }}>{r.title}</span></span>
                      {rec && <span className="tag">추천</span>}
                    </button>
                  );
                })}
              </div>
            </section>
            {match.gaps.length > 0 && (
              <div className="notice warn rise" style={{ alignItems: "flex-start" }}>
                <Icon3D name="spark" size={26} />
                <span className="t-sm"><b>보완하면 좋아요</b><br />{match.gaps.join(", ")} 경험이 부족해요. 관련 기록을 추가해 보세요.</span>
              </div>
            )}
            <div className="mob-bottom">
              <button className="btn btn-primary block" disabled={!picked.length} onClick={create}><Icon name="spark" size={18} color="#fff" />포트폴리오 만들기</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
