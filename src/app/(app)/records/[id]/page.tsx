"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { CATEGORIES, type CareerRecord } from "@/lib/types";
import { Chip, Empty, Field, Icon, Icon3D, PageHeader, SecHead, Toast } from "@/components/ui";

function DetailInner() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { data, ready, upsertRecord, deleteRecord } = useStore();
  const found = data.records.find((r) => r.id === id);
  const [r, setR] = useState<CareerRecord | null>(found ?? null);
  const [skill, setSkill] = useState("");
  const [toast, setToast] = useState(params.get("saved") === "1" ? "보관함에 저장했어요" : "");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (found && !r) setR(found); }, [found, r]);

  if (!ready) return null;
  if (!r) return <Empty icon="doc" title="기록을 찾을 수 없어요" action={<Link href="/records" className="btn btn-light sm">기록 보관함으로</Link>} />;

  const set = (k: keyof CareerRecord, v: string) => setR({ ...r, [k]: v });
  const used = data.portfolios.filter((p) => p.selectedRecordIds.includes(r.id));
  const noNumber = !/\d/.test(r.result);
  const save = () => { upsertRecord(r); setToast(""); setTimeout(() => setToast("저장했어요"), 10); };
  const remove = () => { if (confirm("이 기록을 삭제할까요?")) { deleteRecord(r.id); router.push("/records"); } };
  const addSkill = () => { const v = skill.trim(); if (v && !r.skills.includes(v)) setR({ ...r, skills: [...r.skills, v] }); setSkill(""); };

  return (
    <>
      <PageHeader title="기록 상세" back={{ href: "/records", label: "기록 보관함" }}
        mobileRight={<button className="text-btn" style={{ fontSize: 14 }} onClick={save}>저장</button>}
        actions={<>
          <button className="btn btn-secondary sm" onClick={remove}><Icon name="trash" size={16} />삭제</button>
          <button className="btn btn-primary sm" onClick={save}>저장</button>
        </>} />

      <div className="cols">
        <div className="main-col" style={{ gap: 12 }}>
          <div className="hscroll">
            {CATEGORIES.map((c) => <Chip small key={c} on={r.category === c} onClick={() => setR({ ...r, category: c })}>{c}</Chip>)}
          </div>
          <Field label="제목" value={r.title} onChange={(v) => set("title", v)} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="기간" value={r.period} onChange={(v) => set("period", v)} placeholder="2026.10 ~ 12" />
            <Field label="역할" value={r.role} onChange={(v) => set("role", v)} placeholder="예: 리드 디자이너" />
          </div>
          <Field label="문제" multiline value={r.problem} onChange={(v) => set("problem", v)} placeholder="어떤 문제가 있었나요?" />
          <Field label="행동" multiline value={r.action} onChange={(v) => set("action", v)} placeholder="무엇을 했나요?" />
          <div ref={resultRef}>
            <Field label="성과" multiline value={r.result} onChange={(v) => set("result", v)} placeholder="숫자로 쓰면 더 좋아요 (예: 이탈률 12%p 감소)" />
          </div>
          <div className="row" style={{ ["--gap" as string]: "6px", paddingTop: 4 }}>
            {r.skills.map((s) => (
              <button key={s} className="tag tap" style={{ border: 0, cursor: "pointer", gap: 4 }} onClick={() => setR({ ...r, skills: r.skills.filter((x) => x !== s) })} aria-label={`${s} 태그 삭제`}>
                {s}<span style={{ opacity: 0.6 }}>×</span>
              </button>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); addSkill(); }}>
              <input aria-label="역량 추가" value={skill} onChange={(e) => setSkill(e.target.value)} onBlur={addSkill} placeholder="+ 역량 추가"
                style={{ border: "1px dashed var(--p-line)", background: "transparent", borderRadius: 6, height: 24, padding: "0 8px", fontSize: 12, fontWeight: 600, width: 96, color: "var(--p)", outline: "none" }} />
            </form>
          </div>

          {noNumber && (
            <div className="navy-card rise" style={{ marginTop: 8 }}>
              <Icon3D name="spark" size={28} />
              <span className="grow t-sm" style={{ lineHeight: 1.5 }}>성과에 숫자를 넣으면 공고 매칭도가 올라가요.</span>
              <button className="btn sm" style={{ background: "#fff", color: "var(--d)", height: 34, borderRadius: 10 }}
                onClick={() => { resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); resultRef.current?.querySelector("textarea")?.focus(); }}>추가</button>
            </div>
          )}

          <button className="text-btn mobile-block" style={{ color: "var(--text-3)", alignSelf: "center", marginTop: 12 }} onClick={remove}>이 기록 삭제</button>
        </div>

        <div className="side-col">
          {r.photo && (
            <section className="card flush desk-only">
              <img src={r.photo} alt="" style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }} />
            </section>
          )}
          <section className="card stack" style={{ ["--gap" as string]: "4px" }}>
            <SecHead title="이 기록이 쓰인 포트폴리오" />
            {used.length ? (
              <div className="divided">
                {used.map((p) => (
                  <Link key={p.id} href={`/portfolios/${p.id}`} className="list-row tap">
                    <Icon3D name="doc" size={36} />
                    <span className="lr-body"><span className="lr-title ellipsis">{p.position}</span><span className="lr-sub">{p.company || "회사명 미확인"} · 매칭도 {p.matchScore}%</span></span>
                    <Icon name="right" size={16} color="#C4C7D4" />
                  </Link>
                ))}
              </div>
            ) : <span className="t-sm muted" style={{ paddingTop: 8 }}>아직 없어요. 공고 매칭에서 선택되면 여기에 보여요.</span>}
          </section>
        </div>
      </div>
      {toast && <Toast key={toast}>{toast}</Toast>}
    </>
  );
}

export default function RecordDetailPage() {
  return <Suspense><DetailInner /></Suspense>;
}
