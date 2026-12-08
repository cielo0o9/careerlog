import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 서버 전용 Supabase (service role). 크레딧·결제 반영, 계정 삭제, 메일 발송에만 써요.
 * SUPABASE_SERVICE_ROLE_KEY 는 절대 브라우저에 보내지 않아요 (NEXT_PUBLIC_ 붙이지 않기).
 */
export function adminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** 요청의 Authorization: Bearer <로그인 토큰> 으로 사용자 확인 */
export async function userFromRequest(req: Request): Promise<{ id: string; email: string } | null> {
  const admin = adminClient();
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!admin || !token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}
