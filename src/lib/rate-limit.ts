import { NextResponse } from "next/server";
import { hasAI } from "./ai-server";

/**
 * AI 사용량 제한 (비용이 갑자기 튀지 않게)
 * - 한 사람(접속 주소 기준)이 하루에 AI를 부를 수 있는 횟수: AI_DAILY_LIMIT (기본 40)
 * - 서버가 여러 대로 늘면 대략적인 제한이에요. 정확히 하려면 Supabase 테이블로 옮기면 돼요.
 * - 키가 없을 때(예시 응답)는 제한하지 않아요.
 */
const hits = new Map<string, { day: string; n: number }>();

export function aiLimit(req: Request): NextResponse | null {
  if (!hasAI()) return null;
  const limit = Number(process.env.AI_DAILY_LIMIT || 40);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const day = new Date().toISOString().slice(0, 10);
  const cur = hits.get(ip);
  const n = cur && cur.day === day ? cur.n + 1 : 1;
  hits.set(ip, { day, n });
  if (hits.size > 50_000) hits.clear(); // 메모리 보호
  if (n > limit) return NextResponse.json({ error: "limit", message: "오늘 AI 사용 횟수를 다 썼어요. 내일 다시 해주세요." }, { status: 429 });
  return null;
}

/** 너무 긴 입력은 잘라서 비용을 막아요 */
export const clip = (s: string, max = 12000) => (s.length > max ? s.slice(0, max) : s);
