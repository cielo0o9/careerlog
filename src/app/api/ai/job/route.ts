import { NextResponse } from "next/server";
import { aiLimit, clip } from "@/lib/rate-limit";
import { PROMPT_JOB } from "@/lib/prompts";
import { askClaudeJSON, mockJob } from "@/lib/ai-server";

type JobOut = ReturnType<typeof mockJob>;

/** 공고 링크 또는 본문을 받아 요구 역량을 뽑아요. 링크는 서버에서 본문을 읽어봅니다. */
export async function POST(req: Request) {
  const limited = aiLimit(req);
  if (limited) return limited;
  const { input = "" } = (await req.json()) as { input?: string };
  let text = clip(input.trim(), 15000);
  let fetched = false;
  if (/^https?:\/\//.test(text)) {
    try {
      const res = await fetch(text, { headers: { "User-Agent": "Mozilla/5.0 Fitfolio" }, signal: AbortSignal.timeout(8000) });
      const html = await res.text();
      const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (body.length > 200) {
        text = body.slice(0, 12000);
        fetched = true;
      }
    } catch {}
    if (!fetched) return NextResponse.json({ error: "link_unreadable" }, { status: 422 });
  }
  if (text.length < 20) return NextResponse.json({ error: "too_short" }, { status: 400 });
  const ai = await askClaudeJSON<JobOut>(PROMPT_JOB, `채용공고:\n${text}`);
  return NextResponse.json({ ...(ai ?? mockJob(text)), source: ai ? "claude" : "sample", excerpt: text.slice(0, 200) });
}
