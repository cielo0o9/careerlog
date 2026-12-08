"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthShell from "@/components/AuthShell";
import { useStore } from "@/lib/store";
import { Chip, Icon3D } from "@/components/ui";

const ROLES = [["pen", "디자이너"], ["clip", "기획자·PM"], ["link", "개발자"], ["chart", "마케터"], ["target", "데이터 분석"], ["spark", "기타"]];
const YEARS = ["신입", "1~3년", "3~7년", "7년 이상"];
const STATUS = ["이직 준비 중", "취업 준비 중", "커리어 관리"];

export default function RolePage() {
  const router = useRouter();
  const { data, update } = useStore();
  const [role, setRole] = useState(data.profile.role);
  const [years, setYears] = useState(data.profile.years);
  const [status, setStatus] = useState(data.profile.status);
  useEffect(() => { setRole(data.profile.role); setYears(data.profile.years); setStatus(data.profile.status); }, [data.profile]);

  return (
    <AuthShell step={1}>
      <div className="stack" style={{ ["--gap" as string]: "8px" }}>
        <h1 className="h-page">어떤 일을 하고 계세요?</h1>
        <p className="muted">직군과 연차에 맞춰 AI 질문과 역량 태그가 달라져요.</p>
      </div>
      <div className="grid" style={{ ["--min" as string]: "200px", ["--gap" as string]: "12px" }}>
        {ROLES.map(([icon, label]) => (
          <button key={label} type="button" className={`select-card ${role === label ? "on" : ""}`} onClick={() => setRole(label)} aria-pressed={role === label}>
            <Icon3D name={icon} size={34} />{label}
          </button>
        ))}
      </div>
      <section className="card stack">
        <b>연차</b>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{YEARS.map((y) => <Chip key={y} on={years === y} onClick={() => setYears(y)}>{y}</Chip>)}</div>
        <b style={{ marginTop: 8 }}>지금 상황</b>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{STATUS.map((y) => <Chip key={y} on={status === y} onClick={() => setStatus(y)}>{y}</Chip>)}</div>
      </section>
      <div className="row between">
        <Link href="/login" className="btn btn-secondary">이전</Link>
        <button className="btn btn-primary" onClick={() => { update((d) => ({ ...d, profile: { ...d.profile, role, years, status } })); router.push("/onboarding/import"); }}>다음</button>
      </div>
    </AuthShell>
  );
}
