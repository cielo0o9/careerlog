import { NextResponse } from "next/server";
import { adminClient, userFromRequest } from "@/lib/server-auth";
import { portoneReady, verifyAndApply } from "@/lib/pay-server";
import { PLAN_AMOUNT, isPlan } from "@/lib/pay";

/**
 * 결제 확인
 * - 포트원 키가 있으면: 포트원에 결제를 다시 조회해 금액·상태를 확인하고 계정에 반영
 * - 키가 없고 계정 저장(Supabase)도 없으면: 미리보기용 테스트 결제로 통과
 * - 키가 없는데 계정 저장은 있으면: 무료로 크레딧이 생기지 않게 막아요
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { paymentId?: string; test?: boolean; plan?: string };

  if (!portoneReady()) {
    if (adminClient() || process.env.NEXT_PUBLIC_SUPABASE_URL) {
      return NextResponse.json({ ok: false, error: "not_ready", message: "결제는 곧 열려요." }, { status: 503 });
    }
    if (!isPlan(body.plan)) return NextResponse.json({ ok: false, error: "bad_data" }, { status: 400 });
    return NextResponse.json({ ok: true, test: true, plan: body.plan, amount: PLAN_AMOUNT[body.plan] });
  }

  if (!body.paymentId) return NextResponse.json({ ok: false, error: "bad_data" }, { status: 400 });
  const user = await userFromRequest(req);
  const r = await verifyAndApply(body.paymentId, user?.id);
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
