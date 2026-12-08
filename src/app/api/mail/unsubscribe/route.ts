import { adminClient } from "@/lib/server-auth";
import { unsubToken } from "@/lib/mail-token";

/** 메일 아래 '수신 거부' 링크: 로그인 없이 바로 꺼져요 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const u = url.searchParams.get("u") || "";
  const t = url.searchParams.get("t") || "";
  const admin = adminClient();
  let ok = false;
  if (admin && u && t === unsubToken(u)) {
    const { error } = await admin.from("profiles").update({ weekly_mail: false }).eq("id", u);
    ok = !error;
  }
  const msg = ok ? "주간 기록 알림 메일을 껐어요. 설정에서 언제든 다시 켤 수 있어요." : "링크가 올바르지 않아요. 설정에서 직접 꺼주세요.";
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>수신 거부</title><body style="font-family:sans-serif;display:flex;min-height:90vh;align-items:center;justify-content:center;padding:24px;text-align:center;color:#1E1B4B"><p>${msg}</p></body>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
