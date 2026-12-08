import Anthropic from "@anthropic-ai/sdk";
import type { CareerRecord, Category, OrganizedRecord } from "./types";
import { CATEGORIES } from "./types";

/** ANTHROPIC_API_KEY 가 있으면 Claude를 호출하고, 없거나 실패하면 null을 돌려줍니다. */
export function hasAI() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export async function askClaudeJSON<T>(system: string, content: Anthropic.MessageParam["content"]): Promise<T | null> {
  if (!hasAI()) return null;
  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const msg = await client.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 3000,
      system,
      messages: [{ role: "user", content }],
    });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < 0) return null;
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch (e) {
    console.error("[claude]", e);
    return null;
  }
}

// ---------------- 샘플(키 없을 때) ----------------
const SKILL_WORDS: Record<string, string[]> = {
  "사용자 리서치": ["리서치", "인터뷰", "사용자 조사", "설문", "usability", "사용성"],
  "데이터 분석": ["데이터", "분석", "지표", "sql", "a/b", "실험", "통계"],
  "디자인 시스템": ["디자인 시스템", "컴포넌트", "가이드"],
  "UX 개선": ["ux", "개편", "개선", "사용성", "화면"],
  "전환율": ["전환", "이탈", "결제", "구매", "가입"],
  "그로스": ["그로스", "성장", "활성", "리텐션"],
  "협업": ["협업", "개발자", "기획자", "커뮤니케이션"],
  "리더십": ["리드", "리더", "팀장", "회고", "멘토"],
  "프로토타이핑": ["프로토타입", "피그마", "figma"],
};

export function guessSkills(text: string, max = 5): string[] {
  const t = text.toLowerCase();
  return Object.entries(SKILL_WORDS)
    .filter(([, words]) => words.some((w) => t.includes(w)))
    .map(([k]) => k)
    .slice(0, max);
}

function guessCategory(text: string): Category {
  if (/수료|자격|과정|교육|강의/.test(text)) return "교육·자격";
  if (/수상|어워드|상을/.test(text)) return "수상";
  if (/리드|회고|팀장|멘토/.test(text)) return "리더십";
  if (/%|증가|감소|개선|달성/.test(text)) return "성과";
  return "프로젝트";
}

export function mockOrganize(answers: string[]): OrganizedRecord {
  const [what = "", why = "", how = "", result = "", who = ""] = answers.map((a) => (a || "").trim());
  const all = answers.join(" ");
  const hasNumber = /\d/.test(result);
  return {
    title: what.replace(/(을|를)?\s*(했어요|했습니다|했음|했다)\.?$/, "").slice(0, 30) || "새 기록",
    period: "",
    role: who.slice(0, 20),
    category: guessCategory(all),
    problem: why,
    action: how || what,
    result,
    skills: guessSkills(all).length ? guessSkills(all) : ["문제 해결", "협업"],
    missing: hasNumber ? [] : ["성과 수치"],
    follow_up_question: hasNumber ? "" : "결과를 숫자로 말할 수 있나요? (예: 이탈률 12%p 감소)",
  };
}

export function mockJob(text: string) {
  const firstLine = text.split(/\n/).map((s) => s.trim()).find(Boolean) || "";
  const skills = guessSkills(text, 8);
  const req = (skills.length ? skills : ["사용자 리서치", "UX 개선", "데이터 분석"]).slice(0, 4);
  return {
    company: "",
    position: /디자이너|기획|개발|마케터|PM|매니저/.test(firstLine) ? firstLine.slice(0, 30) : "프로덕트 디자이너",
    experience_years: (text.match(/\d+\s*~\s*\d+\s*년|\d+년 이상/) || [""])[0],
    required: req.map((s) => ({ skill: s, evidence: "" })),
    preferred: ["협업"].map((s) => ({ skill: s, evidence: "" })),
    keywords: req,
  };
}

export function mockMatch(required: string[], records: CareerRecord[]) {
  const skills = required.map((skill) => {
    const hits = records.filter((r) => r.skills.includes(skill) || `${r.title} ${r.action} ${r.result}`.includes(skill));
    const score = Math.min(100, hits.length * 40 + (hits.length ? 20 : 0));
    return { skill, score, record_ids: hits.map((h) => h.id) };
  });
  const match_score = Math.round(skills.reduce((a, s) => a + s.score, 0) / Math.max(1, skills.length));
  const selected = Array.from(new Set(skills.flatMap((s) => s.record_ids))).slice(0, 5);
  const pick = records.filter((r) => selected.includes(r.id));
  const metrics = pick
    .map((r) => ({ value: (r.result.match(/[+-]?\d+(\.\d+)?\s*(%p|%|배|개|회|명)?/) || [""])[0].trim(), label: r.title }))
    .filter((m) => m.value)
    .slice(0, 3);
  return {
    match_score,
    skills,
    selected_records: selected.length ? selected : records.slice(0, 3).map((r) => r.id),
    gaps: skills.filter((s) => s.score < 50).map((s) => s.skill),
    portfolio: {
      headline: "문제를 찾고 지표로 증명하는 실무자",
      summary: pick.length
        ? `${pick.map((r) => r.title).slice(0, 2).join(", ")} 등을 통해 ${pick[0].result} 같은 성과를 만들었습니다.`
        : "기록을 더 추가하면 소개 문장이 더 구체적으로 만들어져요.",
      key_metrics: metrics,
    },
  };
}

export function mockResume(): { records: Omit<CareerRecord, "id" | "createdAt">[] } {
  return {
    records: [
      { title: "결제 화면 개편", period: "2026.10 ~ 2026.12", role: "리드 디자이너", category: "프로젝트", problem: "결제 단계 이탈 증가", action: "결제 화면 UI와 입력 단계 개편", result: "이탈률 12%p 감소", skills: ["UX 개선", "전환율"] },
      { title: "온보딩 개편 런칭", period: "2026.08 ~ 2026.11", role: "프로덕트 디자이너", category: "성과", problem: "가입 후 첫 주 이탈", action: "온보딩 3단계 재구성", result: "전환율 18% → 24%", skills: ["그로스", "UX 개선"] },
      { title: "디자인 시스템 구축", period: "2025.03 ~ 2025.09", role: "담당자", category: "프로젝트", problem: "컴포넌트 불일치", action: "컴포넌트 120개 정리", result: "제작 시간 단축", skills: ["디자인 시스템"] },
      { title: "사용자 인터뷰 20회", period: "2025.01 ~ 2025.02", role: "리서처", category: "프로젝트", problem: "핵심 사용자 이해 부족", action: "사용자 인터뷰 20회 진행", result: "인사이트 12개 도출", skills: ["사용자 리서치"] },
      { title: "UX 리서치 과정 수료", period: "2026.11", role: "수강생", category: "교육·자격", problem: "정량 리서치 역량 부족", action: "8주 과정 수료", result: "설문 분석 프로젝트 완료", skills: ["사용자 리서치", "데이터 분석"] },
      { title: "사내 디자인 어워드", period: "2025.12", role: "수상자", category: "수상", problem: "", action: "결제 개편 프로젝트로 수상", result: "최우수상", skills: ["UX 개선"] },
    ],
  };
}

export function normalizeCategory(c: string): Category {
  return (CATEGORIES as string[]).includes(c) ? (c as Category) : "프로젝트";
}
