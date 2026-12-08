"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { CATEGORIES, type CareerRecord } from "@/lib/types";
import { Chip, Empty, Field, Icon, Icon3D, PageHeader } from "@/components/ui";

function DetailInner() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const { data, ready, upsertRecord, deleteRecord } = useStore();
  const found = data.records.find((r) => r.id === id);
  const [r, setR] = useState<CareerRecord | null>(found ?? null);
  const [skill, setSkill] = useState("");
  const [saved, setSaved] = useState(params.get("saved") === "1");

  useEffect(() => { if (found && !r) setR(found); }, [found, r]);

  if (!ready) return null;
  if (!r) return <Empty icon="doc" title="기록을 찾을 수 없어요" action={<Link href="/records" className="btn btn-light sm">기록 보관함으로</Link>} />;

  const set = (k: keyof CareerRecord, v: string) => setR({ ...r, [k]: v });
  const used = data.portfolios.filter((p) => p.selectedRecordIds.includes(r.id));

  return (
    <>
      <PageHeader title="기록 상세" back={{ href: "/records", label: "기록 보관함" }} mobileRight={<button style={{ border: 0, background: "none", color: "var(--p)", fontWeight: 800, fontSize: 15, cursor: "pointer" }} onClick={() => { upsertRecord(r); setSaved(true); }}>저장</button>}
        actions={<>
          <button className="btn btn-secondary sm" onClick={() => { if (confirm("이 기록을 삭제할까요?")) { deleteRecord(r.id); router.push("/records"); } }}><Icon name="trash" size={16} />삭제</button>
          <button className="btn btn-primary sm" onClick={() => { upsertRecord(r); setSaved(true); }}>저장</button>
        </>} />
      {saved && <div className="notice ok"><Icon name="check" size={18} color="#059669" stroke={3} />저장했어요. 공고 매칭에 바로 쓰여요.</div>}
      <div className="cols">
        <section className="card main-col" style={{ gap: 14 }}>
          <div className="row" style={{ ["--gap" as string]: "8px" }}>
            {CATEGORIES.map((c) => <Chip small key={c} on={r.category === c} onClick={() => setR({ ...r, category: c })}>{c}</Chip>)}
          </div>
          <Field label="제목" value={r.title} onChange={(v) => set("title", v)} />
          <div className="grid" style={{ ["--min" as string]: "200px", ["--gap" as string]: "12px" }}>
            <Field label="기간" value={r.period} onChange={(v) => set("period", v)} placeholder="2026.10 ~ 2026.12" />
            <Field label="역할" value={r.role} onChange={(v) => set("role", v)} />
          </div>
          <Field label="문제" multiline value={r.problem} onChange={(v) => set("problem", v)} />
          <Field label="행동" multiline value={r.action} onChange={(v) => set("action", v)} />
          <Field label="성과" multiline value={r.result} onChange={(v) => set("result", v)} placeholder="숫자로 쓰면 더 좋아요 (예: 이탈률 12%p 감소)" />
          <div className="row" style={{ ["--gap" as string]: "6px" }}>
            {r.skills.map((s) => (
              <button key={s} className="tag" style={{ border: 0, cursor: "pointer" }} onClick={() => setR({ ...r, skills: r.skills.filter((x) => x !== s) })} aria-label={`${s} 태그 삭제`}>{s} ×</button>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); if (skill.trim()) { setR({ ...r, skills: [...r.skills, skill.trim()] }); setSkill(""); } }}>
              <input aria-label="역량 추가" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="+ 역량 추가"
                style={{ border: "1px dashed #C7C9F5", borderRadius: 8, padding: "5px 10px", fontSize: 12, width: 110, color: "var(--p)" }} />
            </form>
          </div>
        </section>
        <div className="side-col">
          {r.photo && <section className="card stack"><h2 className="h-sec">대표 이미지</h2><img src={r.photo} alt="" style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 14 }} /></section>}
          {!/\d/.test(r.result) && (
            <div style={{ background: "var(--d)", color: "#fff", borderRadius: 22, padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              <Icon3D name="spark" size={32} />
              <span style={{ lineHeight: 1.55 }}>성과에 숫자를 넣으면 공고 매칭도가 올라가요.</span>
            </div>
          )}
          <section className="card stack">
            <h2 className="h-sec">이 기록이 쓰인 포트폴리오</h2>
            {used.length ? used.map((p) => (
              <Link key={p.id} href={`/portfolios/${p.id}`} className="row" style={{ textDecoration: "none", color: "var(--d)", flexWrap: "nowrap" }}>
                <Icon3D name="doc" size={36} /><span className="stack" style={{ ["--gap" as string]: "2px" }}><b>{p.position}</b><span className="small muted">{p.company || "회사명 미확인"}</span></span>
              </Link>
            )) : <span className="small muted">아직 없어요. 공고 매칭에서 선택되면 여기에 보여요.</span>}
          </section>
        </div>
      </div>
    </>
  );
}

export default function RecordDetailPage() {
  return <Suspense><DetailInner /></Suspense>;
}
