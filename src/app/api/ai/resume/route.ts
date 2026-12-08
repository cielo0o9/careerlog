import { NextResponse } from "next/server";
import { aiLimit } from "@/lib/rate-limit";
import { PROMPT_RESUME } from "@/lib/prompts";
import { askClaudeJSON, mockResume, normalizeCategory } from "@/lib/ai-server";

type ResumeOut = ReturnType<typeof mockResume>;

/** 이력서 PDF를 받아 경험 목록을 돌려줘요. PDF는 Claude가 직접 읽습니다. */
export async function POST(req: Request) {
  const limited = aiLimit(req);
  if (limited) return limited;
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "no_file" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) // Vercel 요청 크기 한도(4.5MB) 안쪽
    return NextResponse.json({ error: "too_large" }, { status: 413 });

  let ai: ResumeOut | null = null;
  if (file.type === "application/pdf") {
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    ai = await askClaudeJSON<ResumeOut>(PROMPT_RESUME, [
      { type: "document", source: { type: "base64", media_type: "application/pdf", data } },
      { type: "text", text: "이 이력서에서 경험을 찾아 정리해줘." },
    ]);
  } else {
    const text = (await file.text()).slice(0, 20000);
    ai = await askClaudeJSON<ResumeOut>(PROMPT_RESUME, `이력서:\n${text}`);
  }
  const out = ai ?? mockResume();
  return NextResponse.json({
    records: out.records.map((r) => ({ ...r, category: normalizeCategory(r.category) })),
    source: ai ? "claude" : "sample",
    fileName: file.name,
  });
}
