"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { uid, useStore } from "@/lib/store";
import type { JobAnalysis, Portfolio, SkillMatch } from "@/lib/types";
import { Icon, Icon3D, MobileIconLink, PageHeader, Ring, SkillBar } from "@/components/ui";

type MatchOut = {
  match_score: number;
  skills: { skill: string; score: number; record_ids: string[] }[];
  selected_records: string[];
  gaps: string[];
  portfolio: { headline: string; summary: string; key_metrics: { value: string; label: string }[] };
  source?: string;
};

export default function MatchPage() {
  const router = useRouter();
  const { data, addJob, upsertPortfolio } = useStore();
  const [input, setInput] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState("");
  const [job, setJob] = useState<JobAnalysis | null>(null);
  const [match, setMatch] = useState<MatchOut | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const tooFew = data.records.length < 2;

  async function analyze() {
    setError("");
    setState("loading");
    const res = await fetch("/api/ai/job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input }) });
    if (!res.ok) {
      const { error } = await res.json();
      setError(error === "link_unreadable" ? "이 링크는 읽을 수 없어요. 공고 본문을 복사해서 붙여넣어 주세요." : "공고 내용이 너무 짧아요. 자격 요건이 보이도록 더 붙여넣어 주세요.");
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
    const m = (await mr.json()) as MatchOut;
    setMatch(m);
    setPicked(m.selected_records);
    setState("done");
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

  return (
    <>
      <PageHeader title="공고 맞춤 포트폴리오" mobileTitle="공고 매칭" mobileRight={<MobileIconLink href="/jobs" icon="doc" label="분석한 공고" />} sub="공고의 요구 역량과 내 기록을 비교해요" actions={<Link href="/jobs" className="btn btn-secondary sm">분석한 공고</Link>} />
      {tooFew && (
        <div className="notice warn"><Icon3D name="spark" size={28} /><span className="grow">기록이 2개 이상이면 매칭이 정확해져요.</span><Link href="/record" className="btn btn-light sm">기록하기</Link></div>
      )}
      <section className="card stack">
        <h2 className="h-sec">공고 입력</h2>
        <label className="field">
          <span className="label">채용공고 링크 또는 본문</span>
          <textarea rows={4} value={input} onChange={(e) => setInput(e.target.value)} placeholder={"링크를 붙여넣거나, 공고의 자격 요건·우대 사항을 복사해 넣어주세요.\n예) 프로덕트 디자이너 / 경력 3~5년 / 사용자 리서치 경험 / 데이터 분석 역량 우대"} />
        </label>
        {error && <div className="notice warn small">{error}</div>}
        <div className="row between">
          <span className="small muted">링크를 읽을 수 없으면 본문을 붙여넣어도 돼요</span>
          <button className="btn btn-primary sm" disabled={state === "loading" || input.trim().length < 5} onClick={analyze}>
            {state === "loading" ? "분석 중..." : "분석하기"}
          </button>
        </div>
      </section>

      {state === "done" && job && match && (
        <div className="cols">
          <div className="main-col">
            <section className="card flush">
              <img src="/photos/office.jpg" alt="" style={{ width: "100%", height: 150, objectFit: "cover", display: "block" }} />
              <div className="stack" style={{ padding: 22 }}>
                <div className="row" style={{ ["--gap" as string]: "18px", flexWrap: "nowrap" }}>
                  <div className="grow stack" style={{ ["--gap" as string]: "4px" }}>
                    <span className="small muted">{job.company || "회사명 미확인"}{job.experienceYears ? ` · ${job.experienceYears}` : ""}</span>
                    <b style={{ fontSize: 21 }}>{job.position}</b>
                  </div>
                  <Ring pct={match.match_score} size={100} />
                </div>
                {match.skills.map((s) => <SkillBar key={s.skill} skill={s.skill} score={s.score} />)}
                {match.source === "sample" && <div className="notice warn small">API 키가 없어서 샘플 분석 결과예요.</div>}
              </div>
            </section>
          </div>
          <div className="side-col">
            <section className="card stack" style={{ ["--gap" as string]: "6px" }}>
              <div className="row between"><h2 className="h-sec">추천 경험</h2><span className="small muted">{picked.length}개 선택됨</span></div>
              {data.records.map((r) => {
                const on = picked.includes(r.id);
                return (
                  <label key={r.id} className="row" style={{ minHeight: 36, fontSize: 15, cursor: "pointer", flexWrap: "nowrap" }}>
                    <input type="checkbox" checked={on} onChange={() => setPicked(on ? picked.filter((x) => x !== r.id) : [...picked, r.id])} style={{ width: 20, height: 20, accentColor: "var(--p)" }} />
                    {r.title}
                  </label>
                );
              })}
            </section>
            {match.gaps.length > 0 && (
              <div className="notice warn" style={{ alignItems: "flex-start" }}>
                <Icon3D name="spark" size={30} />
                <span><b>보완하면 좋아요</b><br />{match.gaps.join(", ")} 경험이 부족해요. 관련 기록을 추가해 보세요.</span>
              </div>
            )}
            <button className="btn btn-primary block" disabled={!picked.length} onClick={create}><Icon name="spark" size={18} color="#fff" />포트폴리오 만들기</button>
          </div>
        </div>
      )}
    </>
  );
}
