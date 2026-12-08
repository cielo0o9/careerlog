"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { Avatar, Chip, Field, Icon, PageHeader } from "@/components/ui";

const ROLES = ["디자이너", "기획자·PM", "개발자", "마케터", "데이터 분석", "기타"];
const YEARS = ["신입", "1~3년", "3~7년", "7년 이상"];
const STATUS = ["이직 준비 중", "취업 준비 중", "커리어 관리"];

export default function ProfileEditPage() {
  const router = useRouter();
  const { data, update } = useStore();
  const [pf, setPf] = useState(data.profile);
  useEffect(() => {
    setPf(data.profile);
  }, [data.profile]);

  return (
    <div className="has-mob-bottom stack" style={{ ["--gap" as string]: "18px" }}>
      <PageHeader title="프로필 수정" back={{ href: "/profile", label: "내 정보" }} />
      <div className="row" style={{ justifyContent: "center" }}>
        <span style={{ position: "relative", display: "inline-flex" }}>
          <Avatar name={pf.name} size={88} />
          <span style={{ position: "absolute", right: -2, bottom: -2, width: 30, height: 30, borderRadius: "50%", background: "var(--p)", border: "3px solid var(--bg)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="pen" size={14} color="#fff" /></span>
        </span>
      </div>
      <div className="grid" style={{ ["--min" as string]: "240px", ["--gap" as string]: "12px" }}>
        <Field label="이름" value={pf.name} onChange={(v) => setPf({ ...pf, name: v })} />
        <Field label="직함" value={pf.title} onChange={(v) => setPf({ ...pf, title: v })} />
      </div>
      <section className="card stack">
        <span className="label">직군</span>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{ROLES.map((r) => <Chip small key={r} on={pf.role === r} onClick={() => setPf({ ...pf, role: r })}>{r}</Chip>)}</div>
        <span className="label">연차</span>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{YEARS.map((r) => <Chip small key={r} on={pf.years === r} onClick={() => setPf({ ...pf, years: r })}>{r}</Chip>)}</div>
        <span className="label">지금 상황</span>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{STATUS.map((r) => <Chip small key={r} on={pf.status === r} onClick={() => setPf({ ...pf, status: r })}>{r}</Chip>)}</div>
      </section>
      <div className="mob-bottom-wrap">
        <button className="btn btn-primary block" onClick={() => { update((d) => ({ ...d, profile: pf })); router.push("/profile"); }}>저장하기</button>
      </div>
    </div>
  );
}
