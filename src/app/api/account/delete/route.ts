import { NextResponse } from "next/server";
import { adminClient, userFromRequest } from "@/lib/server-auth";

/** 계정 삭제: 로그인 토큰으로 본인 확인 후 auth 사용자를 지우면 기록·포트폴리오도 함께 지워져요(on delete cascade). */
export async function POST(req: Request) {
  const admin = adminClient();
  if (!admin) return NextResponse.json({ ok: true, local: true });
  const user = await userFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: "delete_failed" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
