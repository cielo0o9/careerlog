"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthShell from "@/components/AuthShell";
import { uid, useStore } from "@/lib/store";
import type { CareerRecord } from "@/lib/types";
import { Icon, Icon3D } from "@/components/ui";

const CAT_ICON: Record<string, string> = { 프로젝트: "folder", 성과: "chart", "교육·자격": "cap", 리더십: "users", 수상: "award" };
type Found = Omit<CareerRecord, "id" | "createdAt">;

export default function ReviewPage() {
  const router = useRouter();
  const { update, upsertRecord, saveProfile, session } = useStore();
  const [found, setFound] = useState<Found[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [source, setSource] = useState("");

  useEffect(() => {
    try {
      const raw = JSON.parse(sessionStorage.getItem("careerlog:import") || "{}");
      const recs: Found[] = raw.records || [];
      setFound(recs);
      setPicked(recs.map((_, i) => i));
      setSource(raw.source || "");
    } catch {}
  }, []);

  function save() {
    const now = Date.now();
    const recs: CareerRecord[] = found.filter((_, i) => picked.includes(i)).map((r, i) => ({ ...r, id: uid(), createdAt: new Date(now - i * 1000).toISOString() }));
    // 처음 가입이면 샘플 기록을 지우고 내 이력서 기록으로 시작해요
    if (session) {
      // 계정 저장: 하나씩 계정에 저장
      [...recs].reverse().forEach((r) => upsertRecord(r));
      saveProfile({ onboarded: true });
    } else {
      update((d) => ({ ...d, records: d.profile.onboarded ? [...recs, ...d.records] : recs, profile: { ...d.profile, onboarded: true } }));
    }
    router.push("/home");
  }

  return (
    <AuthShell step={3}>
      <div className="stack" style={{ ["--gap" as string]: "8px" }}>
        <h1 className="h-page">경험 {found.length}개를 찾았어요</h1>
        <p className="muted">저장할 경험을 확인하면 바로 시작할 수 있어요.</p>
      </div>
      {source === "sample" && <div className="notice warn small">지금은 예시 경험을 보여드려요. 정식 버전에서는 AI가 올린 이력서를 직접 읽어요.</div>}
      {found.length === 0 ? (
        <div className="card stack center" style={{ alignItems: "center" }}>
          <Icon3D name="doc" size={56} /><b>경험을 찾지 못했어요</b>
          <Link href="/record" className="btn btn-light sm">AI 질문으로 시작하기</Link>
        </div>
      ) : (
        <div className="grid" style={{ ["--min" as string]: "340px", ["--gap" as string]: "12px" }}>
          {found.map((r, i) => {
            const on = picked.includes(i);
            return (
              <button key={i} type="button" className={`select-card ${on ? "on" : ""}`} onClick={() => setPicked(on ? picked.filter((x) => x !== i) : [...picked, i])} aria-pressed={on}>
                <span style={{ width: 22, height: 22, borderRadius: 7, background: on ? "var(--p)" : "#fff", border: `1.5px solid ${on ? "var(--p)" : "#D1D5DB"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {on && <Icon name="check" size={14} color="#fff" stroke={3} />}
                </span>
                <Icon3D name={CAT_ICON[r.category] || "folder"} size={36} />
                <span className="stack" style={{ ["--gap" as string]: "3px" }}><b>{r.title}</b><span className="small muted" style={{ fontWeight: 500 }}>{[r.period, r.result].filter(Boolean).join(" · ")}</span></span>
              </button>
            );
          })}
        </div>
      )}
      <div className="row between">
        <Link href="/onboarding/import" className="btn btn-secondary">이전</Link>
        <button className="btn btn-primary" onClick={save}>{picked.length}개 저장하고 시작하기</button>
      </div>
    </AuthShell>
  );
}
