"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { PRICES } from "@/lib/types";
import { Empty, Icon, PageHeader, won } from "@/components/ui";

const METHODS = ["카카오페이", "네이버페이", "토스페이", "신용·체크카드"];

/**
 * 결제 화면. 지금은 테스트 결제(바로 완료)로 동작합니다.
 * KG이니시스(포트원 연동) 연결 방법은 CLAUDE.md의 "결제 연결" 참고.
 */
export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, ready, pay } = useStore();
  const [plan, setPlan] = useState<"single" | "bundle3">("single");
  const [method, setMethod] = useState(METHODS[0]);
  const [agree, setAgree] = useState(false);
  const p = data.portfolios.find((x) => x.id === id);
  if (!ready) return null;
  if (!p) return <Empty icon="receipt" title="결제할 포트폴리오를 찾을 수 없어요" action={<Link href="/portfolios" className="btn btn-light sm">내 포트폴리오</Link>} />;
  const amount = plan === "single" ? PRICES.single : PRICES.bundle3;

  const Opt = ({ k, title, sub, price }: { k: "single" | "bundle3"; title: string; sub: string; price: number }) => (
    <button type="button" className={`select-card ${plan === k ? "on" : ""}`} onClick={() => setPlan(k)} aria-pressed={plan === k}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${plan === k ? "var(--p)" : "#D1D5DB"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {plan === k && <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--p)" }} />}
      </span>
      <span className="grow stack" style={{ ["--gap" as string]: "3px" }}><b>{title}</b><span className="small muted" style={{ fontWeight: 500 }}>{sub}</span></span>
      <b style={{ fontSize: 15 }}>{won(price)}</b>
    </button>
  );

  return (
    <>
      <PageHeader title="결제" back={{ href: `/portfolios/${p.id}`, label: "미리보기" }} />
      <div className="cols">
        <div className="main-col">
          <section className="card stack">
            <h2 className="h-sec">상품 선택</h2>
            <Opt k="single" title="포트폴리오 1건" sub={`${p.company || "회사명 미확인"} ${p.position}`} price={PRICES.single} />
            <Opt k="bundle3" title="3건 묶음" sub="1건당 8,300원 · 남은 건은 다음 공고에 사용" price={PRICES.bundle3} />
          </section>
          <section className="card stack">
            <h2 className="h-sec">결제 수단</h2>
            <div className="grid" style={{ ["--min" as string]: "140px", ["--gap" as string]: "10px" }}>
              {METHODS.map((m) => (
                <button key={m} type="button" className={`select-card ${method === m ? "on" : ""}`} style={{ justifyContent: "center", height: 56 }} onClick={() => setMethod(m)} aria-pressed={method === m}>{m}</button>
              ))}
            </div>
          </section>
        </div>
        <section className="card side-col" style={{ gap: 14 }}>
          <h2 className="h-sec">결제 정보</h2>
          <div className="row between small muted"><span>상품 금액</span><span>{won(amount)}</span></div>
          <div className="row between" style={{ alignItems: "baseline" }}><b>총 결제 금액</b><b style={{ fontSize: 22 }}>{won(amount)}</b></div>
          <label className="row" style={{ fontSize: 13, cursor: "pointer", flexWrap: "nowrap" }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--p)" }} />
            결제 내용을 확인했으며 이에 동의합니다
          </label>
          <div className="mob-bottom">
            <button className="btn btn-primary block" disabled={!agree} onClick={() => { pay(p.id, plan, amount, method); router.push(`/pay/done/${p.id}`); }}>
              {won(amount)} 결제하기
            </button>
          </div>
          <div className="notice warn small">지금은 테스트 결제예요. 실제 돈이 나가지 않아요.</div>
          <Link href="/terms" className="small muted">환불 규정 보기</Link>
        </section>
      </div>
    </>
  );
}
