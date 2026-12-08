"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon3D, PageHeader, dateKo, won } from "@/components/ui";

export default function PaymentsPage() {
  const { data } = useStore();
  return (
    <>
      <PageHeader title="결제 내역" back={{ href: "/profile", label: "내 정보" }} />
      <div className="row between" style={{ background: "linear-gradient(150deg,#5B52F0,#3F37C9)", color: "#fff", borderRadius: 22, padding: "18px 20px" }}>
        <span className="stack" style={{ ["--gap" as string]: "4px" }}><span className="small" style={{ opacity: 0.85 }}>남은 포트폴리오 이용권</span><b style={{ fontSize: 21 }}>{data.credits}건</b></span>
        <Link href="/match" className="btn sm" style={{ background: "rgba(255,255,255,.18)", color: "#fff" }}>새 포트폴리오</Link>
      </div>
      <section className="card divided" style={{ padding: "4px 18px" }}>
        {data.payments.length === 0 && <p className="small muted" style={{ padding: "16px 0" }}>아직 결제 내역이 없어요.</p>}
        {data.payments.map((p) => (
          <div key={p.id} className="row" style={{ padding: "14px 0", flexWrap: "nowrap" }}>
            <Icon3D name="receipt" size={34} />
            <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{p.title}</b><span className="small muted">{dateKo(p.createdAt)} · {p.method}</span></span>
            <b>{won(p.amount)}</b>
          </div>
        ))}
      </section>
    </>
  );
}
