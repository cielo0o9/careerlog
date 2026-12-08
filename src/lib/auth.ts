"use client";

/**
 * 로그인 (Supabase Auth)
 * 환경 변수가 없으면 null 을 돌려주고, 화면은 예전처럼 바로 로그인된 것으로 처리해요(미리보기용).
 */
import { supabase } from "./supabase";

const origin = () => (typeof window === "undefined" ? "" : window.location.origin);
export const callbackUrl = () => `${origin()}/auth/callback`;

export type AuthResult = { ok: true; needsConfirm?: boolean } | { ok: false; message: string };

/** 카카오·구글: 해당 사이트로 이동했다가 /auth/callback 으로 돌아와요 */
export async function signInWith(provider: "kakao" | "google"): Promise<AuthResult | null> {
  const sb = supabase();
  if (!sb) return null;
  const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: callbackUrl() } });
  return error ? { ok: false, message: "로그인 창을 열지 못했어요. 잠시 후 다시 해주세요." } : { ok: true };
}

/**
 * 이메일: 있으면 로그인, 없으면 가입.
 * 가입 시 메일 인증을 켜두었다면 needsConfirm 으로 알려줘요.
 */
export async function signInWithEmail(email: string, password: string): Promise<AuthResult | null> {
  const sb = supabase();
  if (!sb) return null;
  if (password.length < 8) return { ok: false, message: "비밀번호는 8자 이상이에요." };
  const login = await sb.auth.signInWithPassword({ email, password });
  if (!login.error) return { ok: true };
  if (/confirm/i.test(login.error.message)) return { ok: false, message: "메일함의 인증 링크를 먼저 눌러주세요." };
  // 처음이면 가입
  const up = await sb.auth.signUp({ email, password, options: { emailRedirectTo: callbackUrl() } });
  if (up.error) return { ok: false, message: up.error.message.includes("rate") ? "잠시 후 다시 해주세요." : "가입하지 못했어요. 이메일을 확인해 주세요." };
  // 이미 있는 이메일이면 identities 가 비어 있어요 → 비밀번호가 틀린 것
  if (up.data.user && up.data.user.identities?.length === 0) return { ok: false, message: "비밀번호가 맞지 않아요." };
  return up.data.session ? { ok: true } : { ok: true, needsConfirm: true };
}

export async function sendPasswordReset(email: string): Promise<AuthResult | null> {
  const sb = supabase();
  if (!sb) return null;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin()}/login/reset` });
  return error ? { ok: false, message: "메일을 보내지 못했어요. 잠시 후 다시 해주세요." } : { ok: true };
}

export async function updatePassword(password: string): Promise<AuthResult | null> {
  const sb = supabase();
  if (!sb) return null;
  if (password.length < 8) return { ok: false, message: "비밀번호는 8자 이상이에요." };
  const { error } = await sb.auth.updateUser({ password });
  return error ? { ok: false, message: "바꾸지 못했어요. 메일의 링크를 다시 눌러주세요." } : { ok: true };
}
