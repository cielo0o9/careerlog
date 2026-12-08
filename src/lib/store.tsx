"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AppData, CareerRecord, JobAnalysis, Portfolio, Payment } from "./types";
import { seedData } from "./seed";

/**
 * 데이터 저장소.
 * 지금은 브라우저(localStorage)에 저장합니다. Supabase를 연결하면 이 파일의 load/save만
 * src/lib/supabase.ts 의 함수로 바꾸면 됩니다. (CLAUDE.md 참고)
 */
const KEY = "careerlog:data:v1";

function load(): AppData {
  if (typeof window === "undefined") return seedData();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...seedData(), ...JSON.parse(raw) } as AppData;
  } catch {}
  return seedData();
}

function save(d: AppData) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(d));
  } catch {}
}

export const uid = () => Math.random().toString(36).slice(2, 10);

interface Store {
  data: AppData;
  ready: boolean;
  update: (fn: (d: AppData) => AppData) => void;
  upsertRecord: (r: CareerRecord) => void;
  deleteRecord: (id: string) => void;
  addJob: (j: JobAnalysis) => void;
  upsertPortfolio: (p: Portfolio) => void;
  pay: (portfolioId: string, plan: "single" | "bundle3", amount: number, method: string) => void;
  reset: () => void;
  wipe: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(seedData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(load());
    setReady(true);
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      save(next);
      return next;
    });
  }, []);

  const store: Store = {
    data,
    ready,
    update,
    upsertRecord: (r) =>
      update((d) => ({ ...d, records: d.records.some((x) => x.id === r.id) ? d.records.map((x) => (x.id === r.id ? r : x)) : [r, ...d.records] })),
    deleteRecord: (id) => update((d) => ({ ...d, records: d.records.filter((x) => x.id !== id) })),
    addJob: (j) => update((d) => ({ ...d, jobs: [j, ...d.jobs.filter((x) => x.id !== j.id)] })),
    upsertPortfolio: (p) =>
      update((d) => ({ ...d, portfolios: d.portfolios.some((x) => x.id === p.id) ? d.portfolios.map((x) => (x.id === p.id ? p : x)) : [p, ...d.portfolios] })),
    pay: (portfolioId, plan, amount, method) =>
      update((d) => {
        const payment: Payment = { id: uid(), title: plan === "single" ? "포트폴리오 1건" : "3건 묶음", amount, method, createdAt: new Date().toISOString() };
        const credits = d.credits + (plan === "single" ? 1 : 3) - 1;
        return {
          ...d,
          credits,
          payments: [payment, ...d.payments],
          portfolios: d.portfolios.map((p) => (p.id === portfolioId ? { ...p, paid: true } : p)),
        };
      }),
    reset: () => {
      const s = { ...seedData(), profile: { ...seedData().profile, loggedIn: true, onboarded: true } };
      save(s);
      setData(s);
    },
    wipe: () => {
      try {
        window.localStorage.removeItem(KEY);
      } catch {}
      setData(seedData());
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
