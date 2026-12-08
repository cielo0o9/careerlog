import { NextResponse } from "next/server";
import { aiLimit } from "@/lib/rate-limit";
import { PROMPT_MATCH } from "@/lib/prompts";
import { askClaudeJSON, mockMatch } from "@/lib/ai-server";
import type { CareerRecord, JobAnalysis, Profile } from "@/lib/types";

type MatchOut = ReturnType<typeof mockMatch>;

export async function POST(req: Request) {
  const limited = aiLimit(req);
  if (limited) return limited;
  const { job, profile, records } = (await req.json()) as { job: JobAnalysis; profile: Profile; records: CareerRecord[] };
  const slim = records.map(({ id, title, period, role, category, problem, action, result, skills }) => ({ id, title, period, role, category, problem, action, result, skills }));
  const user = `공고 분석:\n${JSON.stringify(job)}\n\n사용자 프로필:\n${JSON.stringify({ role: profile.role, years: profile.years, title: profile.title })}\n\n사용자 기록 목록:\n${JSON.stringify(slim)}`;
  const ai = await askClaudeJSON<MatchOut>(PROMPT_MATCH, user);
  const out = ai ?? mockMatch(job.required.map((r) => r.skill), records);
  // 기록에 없는 id는 버려요 (AI가 지어낸 근거 방지)
  const ids = new Set(records.map((r) => r.id));
  out.selected_records = out.selected_records.filter((id) => ids.has(id));
  out.skills = out.skills.map((s) => ({ ...s, record_ids: s.record_ids.filter((id) => ids.has(id)) }));
  return NextResponse.json({ ...out, source: ai ? "claude" : "sample" });
}
