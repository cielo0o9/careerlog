"use client";

/**
 * Supabase 동기화
 * - 앱 타입(camelCase) ↔ 테이블 컬럼(snake_case) 변환
 * - 로그인한 사용자의 데이터를 불러오고, 바뀐 것만 저장
 * - 로그인 전에 이 기기에 쌓은 기록을 처음 로그인할 때 계정으로 옮기기
 * 크레딧·결제 여부는 서버(결제 확인 API, DB 함수)만 바꿀 수 있어요.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AppData, CareerRecord, JobAnalysis, Payment, Portfolio, Profile } from "./types";

type Row = Record<string, unknown>;

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  // 오래된 브라우저용
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/* ---------- 변환 ---------- */
export const recordToRow = (r: CareerRecord, userId: string): Row => ({
  id: r.id, user_id: userId, title: r.title, period: r.period, role: r.role, category: r.category,
  problem: r.problem, action: r.action, result: r.result, skills: r.skills, photo: r.photo ?? null, created_at: r.createdAt,
});
export const rowToRecord = (x: Row): CareerRecord => ({
  id: String(x.id), title: String(x.title ?? ""), period: String(x.period ?? ""), role: String(x.role ?? ""),
  category: x.category as CareerRecord["category"], problem: String(x.problem ?? ""), action: String(x.action ?? ""),
  result: String(x.result ?? ""), skills: (x.skills as string[]) ?? [], photo: (x.photo as string) || undefined, createdAt: String(x.created_at),
});

export const jobToRow = (j: JobAnalysis, userId: string): Row => ({
  id: j.id, user_id: userId, company: j.company, position: j.position, experience_years: j.experienceYears,
  required: j.required, preferred: j.preferred, keywords: j.keywords, source: j.source, created_at: j.createdAt,
});
export const rowToJob = (x: Row): JobAnalysis => ({
  id: String(x.id), company: String(x.company ?? ""), position: String(x.position ?? ""), experienceYears: String(x.experience_years ?? ""),
  required: (x.required as JobAnalysis["required"]) ?? [], preferred: (x.preferred as JobAnalysis["preferred"]) ?? [],
  keywords: (x.keywords as string[]) ?? [], source: String(x.source ?? ""), createdAt: String(x.created_at),
});

/** paid 는 보내지 않아요(서버만 바꿈). */
export const portfolioToRow = (p: Portfolio, userId: string): Row => ({
  id: p.id, user_id: userId, job_id: p.jobId && isUuid(p.jobId) ? p.jobId : null, company: p.company, position: p.position,
  match_score: p.matchScore, skills: p.skills, gaps: p.gaps, selected_record_ids: p.selectedRecordIds.filter(isUuid),
  headline: p.headline, summary: p.summary, key_metrics: p.keyMetrics, template: p.template,
  is_public: p.isPublic !== false, cover: p.cover ?? null, redact: p.redact ?? null, created_at: p.createdAt,
});
export const rowToPortfolio = (x: Row): Portfolio => ({
  id: String(x.id), jobId: String(x.job_id ?? ""), company: String(x.company ?? ""), position: String(x.position ?? ""),
  matchScore: Number(x.match_score ?? 0), skills: (x.skills as Portfolio["skills"]) ?? [], gaps: (x.gaps as string[]) ?? [],
  selectedRecordIds: (x.selected_record_ids as string[]) ?? [], headline: String(x.headline ?? ""), summary: String(x.summary ?? ""),
  keyMetrics: (x.key_metrics as Portfolio["keyMetrics"]) ?? [], template: (x.template as Portfolio["template"]) ?? "케이스 스터디",
  paid: Boolean(x.paid), isPublic: x.is_public !== false, cover: (x.cover as string) || undefined,
  redact: (x.redact as Portfolio["redact"]) ?? undefined, createdAt: String(x.created_at),
});

const rowToPayment = (x: Row): Payment => ({
  id: String(x.id), title: x.plan === "bundle3" ? "3건 묶음" : "포트폴리오 1건", amount: Number(x.amount ?? 0),
  method: String(x.method ?? ""), createdAt: String(x.created_at),
});

const profileToRow = (p: Profile) => ({ name: p.name, title: p.title, role: p.role, years: p.years, status: p.status, onboarded: p.onboarded });

/* ---------- 읽기 ---------- */
export async function loadRemote(sb: SupabaseClient, userId: string, email: string, base: AppData): Promise<AppData> {
  const [pr, rec, jobs, pf, pays] = await Promise.all([
    sb.from("profiles").select("*").eq("id", userId).maybeSingle(),
    sb.from("records").select("*").order("created_at", { ascending: false }),
    sb.from("jobs").select("*").order("created_at", { ascending: false }),
    sb.from("portfolios").select("*").order("created_at", { ascending: false }),
    sb.from("payments").select("*").order("created_at", { ascending: false }),
  ]);
  const err = pr.error || rec.error || jobs.error || pf.error || pays.error;
  if (err) throw err;
  const p = (pr.data ?? {}) as Row;
  return {
    ...base,
    profile: {
      ...base.profile,
      name: String(p.name || base.profile.name || ""),
      title: String(p.title ?? ""), role: String(p.role ?? ""), years: String(p.years ?? ""), status: String(p.status ?? ""),
      email, loggedIn: true, onboarded: Boolean(p.onboarded),
    },
    weeklyMail: p.weekly_mail !== false,
    credits: Number(p.credits ?? 0),
    records: (rec.data ?? []).map(rowToRecord),
    jobs: (jobs.data ?? []).map(rowToJob),
    portfolios: (pf.data ?? []).map(rowToPortfolio),
    payments: (pays.data ?? []).map(rowToPayment),
  };
}

/* ---------- 쓰기 ---------- */
export const remote = {
  saveProfile: (sb: SupabaseClient, userId: string, p: Profile) => sb.from("profiles").update(profileToRow(p)).eq("id", userId),
  saveWeeklyMail: (sb: SupabaseClient, userId: string, on: boolean) => sb.from("profiles").update({ weekly_mail: on }).eq("id", userId),
  upsertRecord: (sb: SupabaseClient, userId: string, r: CareerRecord) => sb.from("records").upsert(recordToRow(r, userId)),
  deleteRecord: (sb: SupabaseClient, id: string) => sb.from("records").delete().eq("id", id),
  upsertJob: (sb: SupabaseClient, userId: string, j: JobAnalysis) => sb.from("jobs").upsert(jobToRow(j, userId)),
  upsertPortfolio: (sb: SupabaseClient, userId: string, p: Portfolio) => sb.from("portfolios").upsert(portfolioToRow(p, userId)),
  useCredit: (sb: SupabaseClient, portfolioId: string) => sb.rpc("use_credit", { pid: portfolioId }),
  wipeAll: async (sb: SupabaseClient, userId: string) => {
    // 계정 삭제는 서버 API가 처리하고, 여기서는 기록만 지워요.
    await sb.from("portfolios").delete().eq("user_id", userId);
    await sb.from("jobs").delete().eq("user_id", userId);
    await sb.from("records").delete().eq("user_id", userId);
  },
};

/**
 * 처음 로그인했을 때, 로그인 전에 이 기기에 만든 기록을 계정으로 옮겨요.
 * 예시 데이터(seed)는 옮기지 않아요. 계정에 이미 기록이 있으면 아무것도 하지 않아요.
 */
export async function migrateLocal(sb: SupabaseClient, userId: string, local: AppData, seedIds: Set<string>) {
  const mine = local.records.filter((r) => !seedIds.has(r.id));
  if (!mine.length && !local.portfolios.length) return false;
  const map = new Map<string, string>();
  const fix = (id: string) => {
    if (isUuid(id)) return id;
    if (!map.has(id)) map.set(id, newId());
    return map.get(id)!;
  };
  const records = mine.map((r) => ({ ...r, id: fix(r.id) }));
  const jobs = local.jobs.map((j) => ({ ...j, id: fix(j.id) }));
  const portfolios = local.portfolios.map((p) => ({
    ...p, id: fix(p.id), jobId: p.jobId ? fix(p.jobId) : "",
    selectedRecordIds: p.selectedRecordIds.filter((id) => !seedIds.has(id)).map(fix),
  }));
  if (records.length) await sb.from("records").insert(records.map((r) => recordToRow(r, userId)));
  if (jobs.length) await sb.from("jobs").insert(jobs.map((j) => jobToRow(j, userId)));
  if (portfolios.length) await sb.from("portfolios").insert(portfolios.map((p) => portfolioToRow(p, userId)));
  return true;
}
