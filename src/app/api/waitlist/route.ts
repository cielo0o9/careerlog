import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

/** 사전 신청 이메일 저장. Supabase가 연결되면 waitlist 테이블에 저장하고, 아니면 서버 로그에만 남겨요. */
export async function POST(req: Request) {
  const { email = "" } = (await req.json()) as { email?: string };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.log("[waitlist] (Supabase 미연결)", email);
    return NextResponse.json({ ok: true, stored: false });
  }
  const supabase = createClient(url, key);
  const { error } = await supabase.from("waitlist").insert({ email });
  if (error && error.code !== "23505") {
    console.error("[waitlist]", error);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, stored: true });
}
