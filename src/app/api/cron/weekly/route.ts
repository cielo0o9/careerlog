import { NextResponse } from "next/server";
import { adminClient } from "@/lib/server-auth";
import { sendMail, weeklyMailHtml } from "@/lib/mail";
import { unsubToken } from "@/lib/mail-token";

/**
 * 주간 기록 알림 (매주 월요일 오전 9시, vercel.json 의 crons 가 불러요)
 * Vercel 이 Authorization: Bearer <CRON_SECRET> 을 붙여 보내요. 다른 사람이 부르면 거절.
 */
export const maxDuration = 60;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = adminClient();
  if (!admin || !process.env.RESEND_API_KEY) return NextResponse.json({ ok: true, skipped: "not_configured" });

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
  const { data: users, error } = await admin.from("profiles").select("id, name, email").eq("weekly_mail", true).neq("email", "");
  if (error) return NextResponse.json({ error: "db" }, { status: 500 });

  let sent = 0;
  for (const u of users ?? []) {
    const [{ count: total }, { count: thisWeek }] = await Promise.all([
      admin.from("records").select("id", { count: "exact", head: true }).eq("user_id", u.id),
      admin.from("records").select("id", { count: "exact", head: true }).eq("user_id", u.id).gte("created_at", since),
    ]);
    const unsubscribe = `${site}/api/mail/unsubscribe?u=${u.id}&t=${unsubToken(u.id)}`;
    const ok = await sendMail(u.email, "이번 주에 한 일, 5분만 남겨볼까요?", weeklyMailHtml({ name: u.name, thisWeek: thisWeek ?? 0, total: total ?? 0, site, unsubscribe }));
    if (ok) sent++;
  }
  return NextResponse.json({ ok: true, sent, users: users?.length ?? 0 });
}
