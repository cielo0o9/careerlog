/**
 * 결제 확인 (서버 전용)
 * 포트원에 결제 건을 직접 다시 물어봐서, 실제로 결제됐고 금액이 맞는지 확인한 뒤에만 반영해요.
 */
import { adminClient } from "./server-auth";
import { PLAN_AMOUNT, isPlan, type PayCustomData } from "./pay";

export const portoneReady = () => Boolean(process.env.PORTONE_API_SECRET);

type PortonePayment = {
  id: string;
  status: string; // READY | PAID | FAILED | CANCELLED ...
  amount?: { total?: number };
  customData?: string;
  orderName?: string;
};

export async function fetchPayment(paymentId: string): Promise<PortonePayment | null> {
  const res = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${process.env.PORTONE_API_SECRET}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as PortonePayment;
}

export type ApplyResult =
  | { ok: true; portfolioId: string; plan: string; amount: number; applied: boolean }
  | { ok: false; error: "not_found" | "not_paid" | "amount_mismatch" | "bad_data" | "wrong_user" | "db_failed"; status?: string };

/** 결제 확인 + 계정 반영 (같은 결제가 두 번 와도 한 번만 반영) */
export async function verifyAndApply(paymentId: string, expectUserId?: string): Promise<ApplyResult> {
  const pay = await fetchPayment(paymentId);
  if (!pay) return { ok: false, error: "not_found" };
  if (pay.status !== "PAID") return { ok: false, error: "not_paid", status: pay.status };
  let cd: PayCustomData;
  try {
    cd = JSON.parse(pay.customData || "{}");
  } catch {
    return { ok: false, error: "bad_data" };
  }
  if (!isPlan(cd.plan) || !cd.portfolioId) return { ok: false, error: "bad_data" };
  const expected = PLAN_AMOUNT[cd.plan];
  if (pay.amount?.total !== expected) return { ok: false, error: "amount_mismatch" };
  if (expectUserId && cd.userId && cd.userId !== expectUserId) return { ok: false, error: "wrong_user" };

  let applied = false;
  const admin = adminClient();
  if (admin && cd.userId) {
    const { data, error } = await admin.rpc("apply_payment", {
      p_user: cd.userId, p_portfolio: cd.portfolioId, p_plan: cd.plan, p_amount: expected, p_method: cd.method || "", p_key: paymentId,
    });
    if (error) return { ok: false, error: "db_failed" };
    applied = Boolean(data);
  }
  return { ok: true, portfolioId: cd.portfolioId, plan: cd.plan, amount: expected, applied };
}
