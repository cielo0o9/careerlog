"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import type { AppData, CareerRecord, JobAnalysis, Portfolio, Payment, Profile } from "./types";
import { seedData } from "./seed";
import { supabase } from "./supabase";
import { loadRemote, migrateLocal, newId, remote } from "./sync";

/**
 * 데이터 저장소
 * - Supabase 환경 변수가 없으면: 이 브라우저(localStorage)에만 저장 (지금 미리보기와 같은 방식)
 * - 있으면: 로그인 전에는 브라우저, 로그인 후에는 계정(Supabase)에 저장
 * 화면은 모두 useStore() 만 써요.
 */
const KEY = "careerlog:data:v1";
const SEED_IDS = new Set(seedData().records.map((r) => r.id));

function loadLocal(): AppData {
  if (typeof window === "undefined") return seedData();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...seedData(), ...JSON.parse(raw) } as AppData;
  } catch {}
  return seedData();
}

function saveLocal(d: AppData) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(d));
  } catch {}
}

/** 새 항목 id (계정 저장과 맞도록 UUID) */
export const uid = () => newId();

export type SyncState = "local" | "loading" | "synced" | "error";

interface Store {
  data: AppData;
  ready: boolean;
  /** 로그인한 계정 (Supabase 연결 시) */
  session: Session | null;
  /** 계정 저장을 쓰는지 */
  cloud: boolean;
  sync: SyncState;
  update: (fn: (d: AppData) => AppData) => void;
  saveProfile: (p: Partial<Profile>) => void;
  setWeeklyMail: (on: boolean) => void;
  upsertRecord: (r: CareerRecord) => void;
  deleteRecord: (id: string) => void;
  addJob: (j: JobAnalysis) => void;
  upsertPortfolio: (p: Portfolio) => void;
  /** 이용권 1개로 내보내기 (이미 결제한 건 그대로). 성공하면 true */
  useCredit: (portfolioId: string) => Promise<boolean>;
  /** 결제 반영. 계정 저장이면 서버가 이미 반영했으므로 다시 불러오기만 해요 */
  pay: (portfolioId: string, plan: "single" | "bundle3", amount: number, method: string) => void;
  reload: () => Promise<void>;
  signOut: () => Promise<void>;
  reset: () => void;
  wipe: () => void;
  /** 계정 삭제 (계정 저장이면 서버에서 계정까지 지움) */
  deleteAccount: () => Promise<boolean>;
  /** 로그인 토큰을 붙인 fetch (결제 확인 등 서버 API용) */
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const sb = supabase();
  const cloud = !!sb;
  const [data, setData] = useState<AppData>(seedData);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<SyncState>(cloud ? "loading" : "local");
  const sessionRef = useRef<Session | null>(null);

  const userId = () => sessionRef.current?.user.id;
  const signedIn = () => !!(sb && sessionRef.current);

  /** 계정 데이터를 불러와 화면에 반영 */
  const pull = useCallback(async (s: Session) => {
    if (!sb) return;
    setSync("loading");
    try {
      const local = loadLocal();
      let next = await loadRemote(sb, s.user.id, s.user.email ?? "", local);
      // 처음 로그인: 로그인 전 이 기기에서 만든 기록을 계정으로 옮기기
      if (!next.records.length && !next.portfolios.length && (await migrateLocal(sb, s.user.id, local, SEED_IDS))) {
        next = await loadRemote(sb, s.user.id, s.user.email ?? "", local);
      }
      setData(next);
      setSync("synced");
    } catch (e) {
      console.error("[sync] load failed", e);
      setSync("error");
    }
  }, [sb]);

  useEffect(() => {
    if (!sb) {
      setData(loadLocal());
      setReady(true);
      return;
    }
    let alive = true;
    sb.auth.getSession().then(async ({ data: { session: s } }) => {
      if (!alive) return;
      sessionRef.current = s;
      setSession(s);
      if (s) await pull(s);
      else { setData(loadLocal()); setSync("local"); }
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      const changedUser = sessionRef.current?.user.id !== s?.user.id;
      sessionRef.current = s;
      setSession(s);
      if (event === "SIGNED_OUT") { setData(loadLocal()); setSync("local"); }
      else if (s && changedUser && event === "SIGNED_IN") void pull(s);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [sb, pull]);

  /** 로컬 상태 바꾸기 (로그인 전이면 브라우저에도 저장) */
  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      if (!sessionRef.current) saveLocal(next);
      return next;
    });
  }, []);

  /** 계정 저장 (실패해도 화면은 그대로, 표시만) */
  const push = (op: () => PromiseLike<{ error: unknown }>) => {
    if (!signedIn()) return;
    Promise.resolve(op()).then(({ error }) => {
      if (error) { console.error("[sync] save failed", error); setSync("error"); }
      else setSync("synced");
    });
  };

  const store: Store = {
    data,
    ready,
    session,
    cloud,
    sync,
    update,
    saveProfile: (patch) => {
      update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
      const id = userId();
      if (sb && id) push(() => remote.saveProfile(sb, id, { ...data.profile, ...patch }));
    },
    setWeeklyMail: (on) => {
      update((d) => ({ ...d, weeklyMail: on }));
      const id = userId();
      if (sb && id) push(() => remote.saveWeeklyMail(sb, id, on));
    },
    upsertRecord: (r) => {
      update((d) => ({ ...d, records: d.records.some((x) => x.id === r.id) ? d.records.map((x) => (x.id === r.id ? r : x)) : [r, ...d.records] }));
      const id = userId();
      if (sb && id) push(() => remote.upsertRecord(sb, id, r));
    },
    deleteRecord: (rid) => {
      update((d) => ({ ...d, records: d.records.filter((x) => x.id !== rid) }));
      if (sb) push(() => remote.deleteRecord(sb, rid));
    },
    addJob: (j) => {
      update((d) => ({ ...d, jobs: [j, ...d.jobs.filter((x) => x.id !== j.id)] }));
      const id = userId();
      if (sb && id) push(() => remote.upsertJob(sb, id, j));
    },
    upsertPortfolio: (p) => {
      update((d) => ({ ...d, portfolios: d.portfolios.some((x) => x.id === p.id) ? d.portfolios.map((x) => (x.id === p.id ? p : x)) : [p, ...d.portfolios] }));
      const id = userId();
      if (sb && id) push(() => remote.upsertPortfolio(sb, id, p));
    },
    useCredit: async (portfolioId) => {
      const p = data.portfolios.find((x) => x.id === portfolioId);
      if (!p) return false;
      if (p.paid) return true;
      if (sb && sessionRef.current) {
        const { data: ok, error } = await remote.useCredit(sb, portfolioId);
        if (error || !ok) return false;
        update((d) => ({ ...d, credits: Math.max(0, d.credits - 1), portfolios: d.portfolios.map((x) => (x.id === portfolioId ? { ...x, paid: true } : x)) }));
        return true;
      }
      if (data.credits <= 0) return false;
      update((d) => ({ ...d, credits: d.credits - 1, portfolios: d.portfolios.map((x) => (x.id === portfolioId ? { ...x, paid: true } : x)) }));
      return true;
    },
    pay: (portfolioId, plan, amount, method) => {
      if (sb && sessionRef.current) { void pull(sessionRef.current); return; }
      update((d) => {
        const payment: Payment = { id: uid(), title: plan === "single" ? "포트폴리오 1건" : "3건 묶음", amount, method, createdAt: new Date().toISOString() };
        const credits = d.credits + (plan === "single" ? 1 : 3) - 1;
        return {
          ...d,
          credits,
          payments: [payment, ...d.payments],
          portfolios: d.portfolios.map((p) => (p.id === portfolioId ? { ...p, paid: true } : p)),
        };
      });
    },
    reload: async () => {
      if (sessionRef.current) await pull(sessionRef.current);
    },
    signOut: async () => {
      if (sb) await sb.auth.signOut();
      update((d) => ({ ...d, profile: { ...d.profile, loggedIn: false } }));
    },
    reset: () => {
      const s = { ...seedData(), profile: { ...seedData().profile, loggedIn: true, onboarded: true } };
      if (sb && sessionRef.current) {
        // 계정 저장이면 '처음 상태'는 기록을 비우는 것
        const id = userId()!;
        void remote.wipeAll(sb, id).then(() => pull(sessionRef.current!));
        return;
      }
      saveLocal(s);
      setData(s);
    },
    wipe: () => {
      try {
        window.localStorage.removeItem(KEY);
      } catch {}
      setData(seedData());
    },
    authFetch: (url, init) => {
      const token = sessionRef.current?.access_token;
      const headers = new Headers(init?.headers);
      headers.set("Content-Type", "application/json");
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(url, { ...init, headers });
    },
    deleteAccount: async () => {
      if (sb && sessionRef.current) {
        const res = await store.authFetch("/api/account/delete", { method: "POST" });
        if (!res.ok) return false;
        await sb.auth.signOut();
      }
      try { window.localStorage.removeItem(KEY); } catch {}
      setData(seedData());
      return true;
    },
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("StoreProvider가 필요해요");
  return s;
}

/** 포트폴리오 1건을 내보낼 수 있는지: 이미 결제했거나 남은 이용권이 있으면 가능 */
export function canExport(p: Portfolio, credits: number) {
  return p.paid || credits > 0;
}
