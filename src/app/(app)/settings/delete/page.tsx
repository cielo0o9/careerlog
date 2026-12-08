"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Icon, Icon3D, PageHeader } from "@/components/ui";

const REASONS = ["이직을 마쳤어요", "기능이 부족해요", "기타"];

export default function DeletePage() {
  const router = useRouter();
  const { data, wipe } = useStore();
  const [reason, setReason] = useState(REASONS[0]);
  return (
    <>
      <PageHeader title="계정 삭제" back={{ href: "/settings/privacy", label: "개인정보 및 보안" }} />
      <div className="stack center" style={{ alignItems: "center", ["--gap" as string]: "10px" }}>
        <Icon3D name="lock" size={72} />
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>정말 계정을 삭제할까요?</h2>
        <span className="muted">삭제하면 되돌릴 수 없어요. 먼저 데이터를 내보내 두세요.</span>
      </div>
      <section className="card stack" style={{ ["--gap" as string]: "10px" }}>
        <b>함께 삭제되는 것</b>
        {[`기록 ${data.records.length}개`, `포트폴리오 ${data.portfolios.length}개와 공유 링크`, `남은 이용권 ${data.credits}건 (환불 불가)`].map((t) => (
          <span key={t} className="row" style={{ ["--gap" as string]: "8px", fontSize: 14 }}><Icon name="check" size={16} color="var(--red)" stroke={2.6} />{t}</span>
        ))}
      </section>
      <section className="card stack" style={{ ["--gap" as string]: "8px" }}>
        <b>떠나는 이유 (선택)</b>
        {REASONS.map((r) => (
          <label key={r} className="row" style={{ fontSize: 15, cursor: "pointer" }}>
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} style={{ width: 20, height: 20, accentColor: "var(--p)" }} />{r}
          </label>
        ))}
      </section>
      <button className="btn btn-danger block" onClick={() => { wipe(); router.push("/"); }}>계정 삭제하기</button>
      <Link href="/settings/privacy" className="btn btn-secondary block">취소</Link>
    </>
  );
}
