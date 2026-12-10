"use client";

import Link from "next/link";
import { CompanyInfo } from "@/components/CompanyInfo";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { PRICES } from "@/lib/types";
import { METHODS as PAY_METHODS, PLAN_NAME, type PayCustomData, type Plan } from "@/lib/pay";
import { Empty, Field, Icon, PageHeader, won } from "@/components/ui";

const METHODS = PAY_METHODS.map((m) => m.label) as string[];
const STORE_ID = process.env.NEXT_PUBLIC_PORTONE_STORE_ID;
const CHANNEL_KEY = process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY;
const LIVE = Boolean(STORE_ID && CHANNEL_KEY);
const PHONE_KEY = "careerlog:phone";

/**
 * 결제 화면
 * - 포트원 키가 있으면: KG이니시스 결제창 → 서버(/api/pay/confirm)가 포트원에 다시 확인 → 반영
 * - 없으면: 미리보기용 테스트 결제 (실제 돈이 나가지 않음)
 * 휴대폰에서는 결제창이 다른 화면으로 넘어갔다가 이 주소로 돌아와요(redirectUrl).
 */
function PayInner() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const params = useSearchParams();
  const { data, ready, pay, session, authFetch } = useStore();
  const [plan, setPlan] = useState<Plan>((params.get("plan") as Plan) === "bundle3" ? "bundle3" : "single");
  const [method, setMethod] = useState(params.get("method") || METHODS[0]);
  const [agree, setAgree] = useState(false);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const handled = useRef(false);
  const p = data.portfolios.find((x) => x.id === id);

  useEffect(() => { try { setPhone(localStorage.getItem(PHONE_KEY) || ""); } catch {} }, []);

  /** 서버에 결제 확인을 맡기고, 되면 완료 화면으로 */
  async function confirm(body: Record<string, unknown>) {
    const res = await authFetch("/api/pay/confirm", { method: "POST", body: JSON.stringify(body) });
    const r = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string };
    if (!r.ok) {
      setBusy(false);
      setErr(r.message || (r.error === "not_paid" ? "결제가 끝나지 않았어요." : r.error === "amount_mismatch" ? "결제 금액이 맞지 않아 취소가 필요해요. 문의해 주세요." : "결제를 확인하지 못했어요. 잠시 후 결제 내역을 확인해 주세요."));
      return;
    }
    pay(id, plan, plan === "single" ? PRICES.single : PRICES.bundle3, method);
    router.replace(`/pay/done/${id}`);
  }

  // 휴대폰 결제창에서 돌아온 경우 (?paymentId=...&code=...)
  useEffect(() => {
    const paymentId = params.get("paymentId");
    if (!ready || !paymentId || handled.current) return;
    handled.current = true;
    if (params.get("code")) { setErr(params.get("message") || "결제를 취소했어요."); return; }
    setBusy(true);
    void confirm({ paymentId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, params]);

  async function startPay() {
    if (!p) return;
    setErr("");
    if (!LIVE) {
      setBusy(true);
      return confirm({ test: true, plan });
    }
    if (!/^01\d{8,9}$/.test(phone.replace(/-/g, ""))) return setErr("휴대폰 번호를 확인해 주세요. 결제사에서 필요해요.");
    try { localStorage.setItem(PHONE_KEY, phone); } catch {}
    setBusy(true);
    const m = PAY_METHODS.find((x) => x.label === method) ?? PAY_METHODS[3];
    const paymentId = `fit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const customData: PayCustomData = { userId: session?.user.id, portfolioId: p.id, plan, method };
    const PortOne = await import("@portone/browser-sdk/v2");
    const res = await PortOne.requestPayment({
      storeId: STORE_ID!,
      channelKey: CHANNEL_KEY!,
      paymentId,
      orderName: PLAN_NAME[plan],
      totalAmount: plan === "single" ? PRICES.single : PRICES.bundle3,
      currency: "KRW",
      payMethod: m.payMethod,
      ...("easyPayProvider" in m ? { easyPay: { easyPayProvider: m.easyPayProvider } } : {}),
      customer: { fullName: data.profile.name || "고객", email: data.profile.email || session?.user.email || undefined, phoneNumber: phone.replace(/-/g, "") },
      customData,
      redirectUrl: `${window.location.origin}/pay/${p.id}?plan=${plan}&method=${encodeURIComponent(method)}`,
    });
    if (!res || res.code) {
      setBusy(false);
      setErr(res?.message || "결제를 취소했어요.");
      return;
    }
    await confirm({ paymentId: res.paymentId });
  }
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
          {LIVE && <Field label="휴대폰 번호 (결제 확인용)" type="tel" value={phone} onChange={setPhone} placeholder="010-0000-0000" />}
          <label className="row" style={{ fontSize: 13, cursor: "pointer", flexWrap: "nowrap" }}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ width: 20, height: 20, accentColor: "var(--p)" }} />
            결제 내용을 확인했으며 이에 동의합니다
          </label>
          <div className="mob-bottom">
            <button className="btn btn-primary block" disabled={!agree || busy} onClick={() => void startPay()}>
              {busy ? <span className="spin" /> : `${won(amount)} 결제하기`}
            </button>
          </div>
          {err && <div className="notice warn small">{err}</div>}
          {!LIVE && <div className="notice warn small">지금은 테스트 결제예요. 실제 돈이 나가지 않아요.</div>}
          <Link href="/terms" className="small muted">환불 규정 보기</Link>
          <span className="t-cap muted">결제는 KG이니시스를 통해 안전하게 처리돼요. 7일 이내, 내보내기 전이면 전액 환불돼요.</span>
          <CompanyInfo />
        </section>
      </div>
    </>
  );
}

export default function PayPage() {
  return <Suspense><PayInner /></Suspense>;
}
