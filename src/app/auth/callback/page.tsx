"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { Mark, Typing } from "@/components/ui";

/**
 * 카카오·구글·메일 인증 후 돌아오는 화면.
 * Supabase가 주소에 담아 보낸 로그인 정보를 읽고, 처음이면 가입 단계로, 아니면 홈으로 보내요.
 */
export default function AuthCallback() {
  const router = useRouter();
  const { session, ready, data, sync } = useStore();
  const [failed, setFailed] = useState(false);
  // 카카오·구글로 시작했는지 (아니면 메일 인증 링크로 들어온 것)
  const [oauth, setOauth] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) { router.replace("/login"); return; }
    try { setOauth(sessionStorage.getItem("fitfolio:oauth") === "1"); sessionStorage.removeItem("fitfolio:oauth"); } catch {}
    // 주소의 code 는 Supabase 클라이언트가 자동으로 처리해요(detectSessionInUrl). 오류가 담겨 오면 실패 표시
    if (new URLSearchParams(window.location.search).get("error")) setFailed(true);
    const t = setTimeout(() => setFailed(true), 6000);
    return () => clearTimeout(t);
  }, [router]);

  useEffect(() => {
    if (!ready || !session || sync === "loading") return;
    router.replace(data.profile.onboarded ? "/home" : "/onboarding/role");
  }, [ready, session, sync, data.profile.onboarded, router]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, padding: 24, textAlign: "center" }}>
      <Mark size={44} />
      {failed && !session ? (
        <>
          {oauth ? (
            <>
              <b>로그인을 마치지 못했어요</b>
              <a href="/login" className="btn btn-light sm">다시 시도하기</a>
            </>
          ) : (
            <>
              <b>메일 인증이 끝났어요</b>
              <p className="small muted">가입한 이메일과 비밀번호로 로그인해 주세요.</p>
              <a href="/login" className="btn btn-primary sm">로그인하러 가기</a>
            </>
          )}
        </>
      ) : (
        <>
          <b>로그인하는 중이에요</b>
          <Typing />
        </>
      )}
    </div>
  );
}
