import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase 클라이언트. 환경변수가 없으면 null 이고, 앱은 브라우저 저장(localStorage)으로 동작해요.
 * 연결 순서는 CLAUDE.md "Supabase 연결" 참고.
 */
let client: SupabaseClient | null | undefined;

export function supabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // pkce: 카카오·구글·메일 링크로 돌아오면 주소의 code 를 자동으로 로그인 정보로 바꿔요
  client = url && key ? createClient(url, key, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } }) : null;
  return client;
}

export const hasSupabase = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
