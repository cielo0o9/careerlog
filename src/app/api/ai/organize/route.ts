import { NextResponse } from "next/server";
import { aiLimit } from "@/lib/rate-limit";
import { PROMPT_ORGANIZE } from "@/lib/prompts";
import { askClaudeJSON, mockOrganize, normalizeCategory } from "@/lib/ai-server";
import type { OrganizedRecord } from "@/lib/types";

const QUESTIONS = ["어떤 일을 했나요?", "왜 그 일을 했나요? 어떤 문제가 있었나요?", "구체적으로 무엇을 했나요?", "결과는 어땠나요? 숫자로 말할 수 있나요?", "내 역할과 함께한 사람은?"];

export async function POST(req: Request) {
  const limited = aiLimit(req);
  if (limited) return limited;
  const { role = "", answers = [] } = (await req.json()) as { role?: string; answers?: string[] };
  const user = `직군: ${role}\n` + QUESTIONS.map((q, i) => `Q. ${q}\nA. ${answers[i] || "(답 없음)"}`).join("\n\n");
  const ai = await askClaudeJSON<OrganizedRecord>(PROMPT_ORGANIZE, user);
  const out = ai ?? mockOrganize(answers);
  return NextResponse.json({ ...out, category: normalizeCategory(out.category), source: ai ? "claude" : "sample" });
}
