/**
 * 커리로그 미리보기 (Claude 안에서 바로 열어보는 버전)
 * - 앱 화면 코드(src/app)를 그대로 가져와 한 파일로 묶어요.
 * - 서버 대신 브라우저에서 API 샘플 응답을 돌려줘요.
 * 빌드: npm run preview:build → preview/out
 */
import { createRoot } from "react-dom/client";
import { useCallback, useEffect, useMemo, useState, type ComponentType } from "react";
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

import * as apiOrganize from "@/app/api/ai/organize/route";
import * as apiJob from "@/app/api/ai/job/route";
import * as apiMatch from "@/app/api/ai/match/route";
import * as apiResume from "@/app/api/ai/resume/route";
import * as apiWaitlist from "@/app/api/waitlist/route";

type Route = { pattern: string; C: ComponentType; app?: boolean };
const ROUTES: Route[] = [
  { pattern: "/", C: Landing }, { pattern: "/login", C: Login }, { pattern: "/login/password", C: LoginPassword },
  { pattern: "/terms", C: Terms }, { pattern: "/welcome", C: Welcome },
  { pattern: "/onboarding/role", C: OnRole }, { pattern: "/onboarding/import", C: OnImport }, { pattern: "/onboarding/review", C: OnReview },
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
    const onToast = (e: Event) => setMsg({ t: (e as CustomEvent).detail, n: Date.now() });
    window.addEventListener("preview-toast", onToast);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("preview-toast", onToast); };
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

createRoot(document.getElementById("root")!).render(<PreviewApp />);
