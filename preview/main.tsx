/**
 * 핏폴리오 미리보기 (Claude 안에서 바로 열어보는 버전)
 * - 앱 화면 코드(src/app)를 그대로 가져와 한 파일로 묶어요.
 * - 서버 대신 브라우저에서 API 샘플 응답을 돌려줘요.
 * 빌드: npm run preview:build → preview/out
 */
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { NavContext, type Nav } from "./shims/router";
import { StoreProvider } from "@/lib/store";
import AppShell from "@/components/AppShell";

import Landing from "@/app/page";
import Login from "@/app/login/page";
import LoginPassword from "@/app/login/password/page";
import Terms from "@/app/terms/page";
import Welcome from "@/app/welcome/page";
import OnRole from "@/app/onboarding/role/page";
import OnImport from "@/app/onboarding/import/page";
import OnReview from "@/app/onboarding/review/page";
import Home from "@/app/(app)/home/page";
import Record from "@/app/(app)/record/page";
import Records from "@/app/(app)/records/page";
import RecordDetail from "@/app/(app)/records/[id]/page";
import Match from "@/app/(app)/match/page";
import Jobs from "@/app/(app)/jobs/page";
import Portfolios from "@/app/(app)/portfolios/page";
import Preview from "@/app/(app)/portfolios/[id]/page";
import Pay from "@/app/(app)/pay/[id]/page";
import PayDone from "@/app/(app)/pay/done/[id]/page";
import Profile from "@/app/(app)/profile/page";
import Settings from "@/app/(app)/settings/page";
import SetProfile from "@/app/(app)/settings/profile/page";
import SetPayments from "@/app/(app)/settings/payments/page";
import SetIntegrations from "@/app/(app)/settings/integrations/page";
import SetPrivacy from "@/app/(app)/settings/privacy/page";
import SetExport from "@/app/(app)/settings/export/page";
import SetDelete from "@/app/(app)/settings/delete/page";
import Reports from "@/app/(app)/reports/page";
import Search from "@/app/(app)/search/page";
import Notifications from "@/app/(app)/notifications/page";
import Filter from "@/app/(app)/filter/page";
import Share from "@/app/(app)/share/[id]/page";
import PublicPf from "@/app/p/[id]/page";

import * as apiOrganize from "@/app/api/ai/organize/route";
import * as apiJob from "@/app/api/ai/job/route";
import * as apiMatch from "@/app/api/ai/match/route";
import * as apiResume from "@/app/api/ai/resume/route";
import * as apiWaitlist from "@/app/api/waitlist/route";

type Route = { pattern: string; C: ComponentType; app?: boolean };
const ROUTES: Route[] = [
  { pattern: "/", C: Landing }, { pattern: "/login", C: Login }, { pattern: "/login/password", C: LoginPassword },
  { pattern: "/terms", C: Terms }, { pattern: "/welcome", C: Welcome },
  { pattern: "/onboarding/role", C: OnRole }, { pattern: "/onboarding/import", C: OnImport }, { pattern: "/onboarding/review", C: OnReview }, { pattern: "/p/:id", C: PublicPf },
  ...([
    ["/home", Home], ["/record", Record], ["/records", Records], ["/records/:id", RecordDetail], ["/match", Match], ["/jobs", Jobs],
    ["/portfolios", Portfolios], ["/portfolios/:id", Preview], ["/pay/:id", Pay], ["/pay/done/:id", PayDone], ["/profile", Profile],
    ["/settings", Settings], ["/settings/profile", SetProfile], ["/settings/payments", SetPayments], ["/settings/integrations", SetIntegrations],
    ["/settings/privacy", SetPrivacy], ["/settings/export", SetExport], ["/settings/delete", SetDelete], ["/reports", Reports],
    ["/search", Search], ["/notifications", Notifications], ["/filter", Filter], ["/share/:id", Share],
  ] as [string, ComponentType][]).map(([pattern, C]) => ({ pattern, C, app: true })),
];

function match(pathname: string) {
  const segs = pathname.split("/").filter(Boolean);
  for (const r of ROUTES) {
    const ps = r.pattern.split("/").filter(Boolean);
    if (ps.length !== segs.length) continue;
    const params: Record<string, string> = {};
    if (ps.every((p, i) => (p.startsWith(":") ? ((params[p.slice(1)] = decodeURIComponent(segs[i])), true) : p === segs[i]))) return { r, params };
  }
  return null;
}

/* ---- 서버 대신: /api 요청을 브라우저 안에서 처리 ---- */
const API: Record<string, { POST: (req: Request) => Promise<Response> }> = {
  "/api/ai/organize": apiOrganize, "/api/ai/job": apiJob, "/api/ai/match": apiMatch, "/api/ai/resume": apiResume, "/api/waitlist": apiWaitlist,
};
const realFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
  const route = API[url.split("?")[0]];
  if (route) {
    await new Promise((r) => setTimeout(r, 700)); // AI가 생각하는 시간처럼
    return route.POST(new Request("https://preview.local" + url, init));
  }
  return realFetch(input, init);
};

/* ---- 미리보기 창에서 막힌 기능은 안내로 대신 ---- */
function toast(msg: string) { window.dispatchEvent(new CustomEvent("preview-toast", { detail: msg })); }
window.print = () => toast("미리보기에서는 PDF 저장이 막혀 있어요. 실제 앱에서는 PDF로 저장돼요.");
window.confirm = () => true;
window.alert = (m?: unknown) => toast(String(m ?? ""));
const origCreate = URL.createObjectURL;
URL.createObjectURL = (o: Blob | MediaSource) => { toast("미리보기에서는 파일 내려받기가 막혀 있어요."); return origCreate(o); };

const START = "/home";
function readStart() {
  try { return sessionStorage.getItem("careerlog:preview:path") || START; } catch { return START; }
}

function PreviewApp() {
  const [stack, setStack] = useState<string[]>([readStart()]);
  const [msg, setMsg] = useState<{ t: string; n: number } | null>(null);
  const path = stack[stack.length - 1];
  const pathname = path.split("?")[0];
  const m = match(pathname);

  const go = useCallback((href: string, mode: "push" | "replace") => {
    if (href.startsWith("#")) return;
    setStack((s) => (mode === "push" ? [...s, href] : [...s.slice(0, -1), href]));
    window.scrollTo(0, 0);
  }, []);
  const nav: Nav = useMemo(() => ({
    path, params: m?.params ?? {},
    push: (h) => go(h, "push"), replace: (h) => go(h, "replace"),
    back: () => { setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); window.scrollTo(0, 0); },
  }), [path, m, go]);

  useEffect(() => { try { sessionStorage.setItem("careerlog:preview:path", path); } catch {} }, [path]);

  // Link 가 아닌 <a href="/..."> 도 화면 안에서 이동
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a");
      const href = a?.getAttribute("href");
      if (!a || !href || e.defaultPrevented || !href.startsWith("/") || href.startsWith("//")) return;
      e.preventDefault();
      go(href, "push");
    };
    document.addEventListener("click", onClick);
    const onMsg = (e: MessageEvent) => { if (e.source === window.parent && e.data?.type === "preview-go") go(String(e.data.path), "push"); };
    window.addEventListener("message", onMsg);
    const onToast = (e: Event) => setMsg({ t: (e as CustomEvent).detail, n: Date.now() });
    window.addEventListener("preview-toast", onToast);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("preview-toast", onToast); window.removeEventListener("message", onMsg); };
  }, [go]);

  let body;
  if (!m) body = <div className="content"><div className="card center stack" style={{ alignItems: "center" }}><b>없는 화면이에요</b><button className="btn btn-light sm" onClick={() => go("/home", "push")}>홈으로</button></div></div>;
  else body = m.r.app ? <AppShell><m.r.C key={path} /></AppShell> : <m.r.C key={path} />;

  return (
    <NavContext.Provider value={nav}>
      <StoreProvider>{body}</StoreProvider>
      {msg && <div key={msg.n} className="toast" role="status" style={{ whiteSpace: "normal", width: "max-content", maxWidth: "calc(100vw - 40px)", textAlign: "center" }}>{msg.t}</div>}
    </NavContext.Provider>
  );
}

/* ---- 바깥 화면: 웹/앱 전환 ----
 * 같은 index.html 을 iframe 으로 열어(#inner) 폭을 고정하면, 앱의 반응형(900px 기준)이 그 폭대로 동작해요.
 * 두 화면은 같은 저장소를 써서 기록이 이어지고, 보던 화면도 그대로 따라가요. */
const SIZES = { site: { w: 1920, h: 1080 }, web: { w: 1920, h: 1080 }, app: { w: 390, h: 844 } };
type Mode = keyof typeof SIZES;
const SCREENS: [string, [string, string][]][] = [
  ["시작", [["/", "랜딩페이지"], ["/welcome", "앱 소개"], ["/login", "로그인"], ["/login/password", "비밀번호 찾기"], ["/terms", "약관 동의"]]],
  ["가입", [["/onboarding/role", "직군 선택"], ["/onboarding/import", "이력서 가져오기"], ["/onboarding/review", "가져온 경력 확인"]]],
  ["기록", [["/home", "홈"], ["/record", "이번 주 기록"], ["/records", "내 기록"], ["/records/r1", "기록 상세"], ["/search", "검색"], ["/filter", "필터"], ["/notifications", "알림"]]],
  ["포트폴리오", [["/match", "공고 매칭"], ["/jobs", "분석한 공고"], ["/portfolios", "내 포트폴리오"]]],
  ["내 정보", [["/profile", "내 정보"], ["/settings", "설정"], ["/settings/profile", "프로필 수정"], ["/settings/payments", "결제 내역"], ["/settings/integrations", "연동 관리"], ["/settings/privacy", "개인정보 및 보안"], ["/settings/export", "데이터 내보내기"], ["/settings/delete", "계정 삭제"], ["/reports", "리포트"]]],
];

function Viewer() {
  const [mode, setMode] = useState<Mode>(() => {
    try { const m = localStorage.getItem("careerlog:preview:mode"); if (m === "site" || m === "web" || m === "app") return m; } catch {}
    return "site";
  });
  const [box, setBox] = useState({ w: window.innerWidth, h: window.innerHeight - 56 });
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const on = () => setBox({ w: window.innerWidth, h: window.innerHeight - 56 });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  useEffect(() => { try { localStorage.setItem("careerlog:preview:mode", mode); } catch {} }, [mode]);
  // 홈페이지는 랜딩에서, 앱은 앱 홈에서 시작 (앱에서 보던 화면은 그대로 이어가요)
  const START_OF: Record<Mode, string> = { site: "/", web: "/home", app: "/home" };
  const SITE_PATHS = ["/", "/terms"];
  function setPath(p: string) { try { sessionStorage.setItem("careerlog:preview:path", p); } catch {} }
  function currentPath() { try { return sessionStorage.getItem("careerlog:preview:path") || "/home"; } catch { return "/home"; } }
  function choose(m: Mode) {
    const cur = currentPath();
    if (m === "site") setPath("/");
    else if (SITE_PATHS.includes(cur)) setPath(START_OF[m]);
    setMode(m);
  }
  useState(() => { if (mode === "site") setPath("/"); return 0; });

  const narrow = box.w < 600;
  const size = SIZES[mode];
  // 앱 화면은 휴대폰 틀에, 웹 화면은 넓은 화면을 줄여서 보여줘요. 작은 화면에서 앱은 틀 없이 꽉 차게
  const bare = narrow && mode !== "web"; // 휴대폰에서는 홈페이지·앱을 꽉 차게, 웹 앱만 줄여서
  const pad = bare ? 0 : 24;
  const frameW = bare ? box.w : size.w;
  const frameH = bare ? box.h : size.h;
  const scale = bare ? 1 : Math.min(1, (box.w - pad * 2) / (frameW + (mode === "app" ? 24 : 0)), (box.h - pad * 2) / (frameH + (mode === "app" ? 24 : 0)));

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#E9EBF2" }}>
      <div style={{ height: 56, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 16px", background: "#fff", borderBottom: "1px solid var(--line)" }}>
        {!narrow && <b style={{ fontSize: 14, whiteSpace: "nowrap" }}>핏폴리오 미리보기</b>}
        <div role="tablist" aria-label="보기 방식" style={{ display: "flex", background: "var(--surface-2)", borderRadius: 10, padding: 3, gap: 2 }}>
          {([["site", "홈페이지"], ["web", "웹 앱"], ["app", "모바일 앱"]] as [Mode, string][]).map(([m, label]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => choose(m)}
              style={{ height: 34, padding: narrow ? "0 10px" : "0 14px", border: 0, borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600,
                background: mode === m ? "#fff" : "transparent", color: mode === m ? "var(--d)" : "var(--text-3)", boxShadow: mode === m ? "0 1px 3px rgba(30,27,75,.12)" : "none" }}>
              {label}
            </button>
          ))}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {!narrow && <span className="t-cap muted" style={{ whiteSpace: "nowrap" }}>{size.w} × {size.h}</span>}
          <select aria-label="화면 바로 가기" value="" onChange={(e) => { const v = e.target.value; if (v) frameRef.current?.contentWindow?.postMessage({ type: "preview-go", path: v }, "*"); }}
            style={{ height: 34, borderRadius: 8, border: "1px solid var(--line)", background: "#fff", fontSize: 13, padding: "0 8px", maxWidth: narrow ? 92 : 180, color: "var(--text)" }}>
            <option value="">화면 목록</option>
            {SCREENS.map(([g, items]) => <optgroup key={g} label={g}>{items.map(([path, label]) => <option key={path} value={path}>{label}</option>)}</optgroup>)}
          </select>
        </label>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: bare ? "stretch" : "center", justifyContent: "center", overflow: "hidden" }}>
        <div style={{ width: (frameW + (bare || mode === "web" ? 0 : 24)) * scale, height: (frameH + (bare || mode === "web" ? 0 : 24)) * scale, flexShrink: 0 }}>
          <div style={{
            width: frameW + (bare || mode === "web" ? 0 : 24), height: frameH + (bare || mode === "web" ? 0 : 24), transform: `scale(${scale})`, transformOrigin: "0 0",
            ...(bare ? {} : mode === "app"
              ? { background: "#111", borderRadius: 54, padding: 12, boxShadow: "0 30px 60px -20px rgba(30,27,75,.45)" }
              : { borderRadius: 10, overflow: "hidden", boxShadow: "0 24px 50px -20px rgba(30,27,75,.35)" }),
          }}>
            <iframe ref={frameRef} key={mode} title={{ site: "홈페이지", web: "웹 앱", app: "모바일 앱" }[mode]} src="index.html#inner"
              style={{ width: frameW, height: frameH, border: 0, display: "block", background: "#F5F6FA", borderRadius: bare ? 0 : mode === "app" ? 42 : 0 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

const inner = location.hash === "#inner";
createRoot(document.getElementById("root")!).render(inner ? <PreviewApp /> : <Viewer />);
