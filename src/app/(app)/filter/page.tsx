"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/types";
import { Chip, PageHeader } from "@/components/ui";

export default function FilterPage() {
  const { data } = useStore();
  const [cats, setCats] = useState<Category[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const allSkills = Array.from(new Set(data.records.flatMap((r) => r.skills))).slice(0, 12);
  const count = data.records.filter((r) => (!cats.length || cats.includes(r.category)) && (!skills.length || r.skills.some((s) => skills.includes(s)))).length;
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const href = cats.length === 1 ? `/records?cat=${encodeURIComponent(cats[0])}` : "/records";

  return (
    <>
      <PageHeader title="필터" back={{ href: "/home", label: "홈" }} mobileRight={<button className="small muted" style={{ border: 0, background: "none", cursor: "pointer" }} onClick={() => { setCats([]); setSkills([]); }}>초기화</button>} />
      <section className="card stack">
        <b>카테고리</b>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{CATEGORIES.map((c) => <Chip small key={c} on={cats.includes(c)} onClick={() => setCats(toggle(cats, c))}>{c}</Chip>)}</div>
      </section>
      <section className="card stack">
        <b>역량</b>
        <div className="row" style={{ ["--gap" as string]: "8px" }}>{allSkills.map((s) => <Chip small key={s} on={skills.includes(s)} onClick={() => setSkills(toggle(skills, s))}>{s}</Chip>)}</div>
      </section>
      <Link href={href} className="btn btn-primary block">기록 {count}개 보기</Link>
    </>
  );
}
