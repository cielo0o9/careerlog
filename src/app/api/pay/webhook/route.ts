import { NextResponse } from "next/server";
import { portoneReady, verifyAndApply } from "@/lib/pay-server";

/**
 * 포트원 웹훅: 결제 창을 닫아버리거나 화면이 끊겨도 결제가 반영되게 해요.
 * 포트원 콘솔 > 결제 연동 > 웹훅 주소에 https://<내 주소>/api/pay/webhook 를 넣어요.
 * 받은 내용을 믿지 않고, paymentId 로 포트원에 다시 조회해서 확인해요.
 */
export async function POST(req: Request) {
  if (!portoneReady()) return NextResponse.json({ ok: true });
  const body = (await req.json().catch(() => ({}))) as { type?: string; data?: { paymentId?: string } };
  const paymentId = body.data?.paymentId;
  if (paymentId && (!body.type || body.type === "Transaction.Paid")) {
    const r = await verifyAndApply(paymentId);
    if (!r.ok && r.error === "db_failed") return NextResponse.json(r, { status: 500 }); // 포트원이 다시 보내요
  }
  return NextResponse.json({ ok: true });
}
