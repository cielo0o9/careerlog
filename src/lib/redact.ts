/**
 * 민감 정보 자동 가림
 * 포트폴리오를 내보낼 때 회사 기밀이 될 수 있는 값을 가려요.
 * - 금액(원·만·억), 이메일, 전화번호는 자동으로
 * - 고객사명·프로젝트 코드명처럼 사용자가 적은 단어는 그대로 찾아서
 * 비율(%), 기간, 횟수처럼 성과를 보여주는 숫자는 남겨요.
 */
export type RedactOptions = { on: boolean; words: string[] };

const MASK = "○○";

export function redact(text: string, opt?: RedactOptions): string {
  if (!opt?.on || !text) return text;
  let out = text;
  // 이메일
  out = out.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "•••@•••");
  // 전화번호 (010-1234-5678, 02-123-4567, 01012345678)
  out = out.replace(/\b0\d{1,2}[-. ]?\d{3,4}[-. ]?\d{4}\b/g, "•••-••••-••••");
  // 금액: 1,200만 원 / 30억 / 5천만원 / 120,000원
  out = out.replace(/\d[\d,.]*\s*(조|억|천만|백만|만|천)\s*(원)?/g, (_m, unit: string, won?: string) => `${MASK}${unit}${won ?? ""}`);
  out = out.replace(/\d[\d,.]*\s*원/g, `${MASK}원`);
  // 사용자가 적은 단어 (긴 단어부터)
  const words = [...new Set(opt.words.map((w) => w.trim()).filter(Boolean))].sort((a, b) => b.length - a.length);
  for (const w of words) out = out.split(w).join("○".repeat(Math.min(4, Math.max(2, w.length))));
  return out;
}

/** 가려지는 곳이 몇 군데인지 (화면에 안내용) */
export function countRedactions(texts: string[], opt?: RedactOptions) {
  if (!opt?.on) return 0;
  return texts.reduce((n, t) => n + (t && redact(t, opt) !== t ? 1 : 0), 0);
}
