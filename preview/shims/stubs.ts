// 미리보기에서는 서버가 없어서 쓰지 않는 패키지를 빈 껍데기로 바꿔요.

export class NextResponse extends Response {
  static json(body: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(body), { ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) } });
  }
}
export class NextRequest extends Request {}

// @anthropic-ai/sdk — 키가 없으니 호출되지 않아요
export default class Anthropic {
  messages = { create: async () => { throw new Error("no api in preview"); } };
}

// @supabase/supabase-js — 환경 변수가 없으니 호출되지 않아요
export function createClient() {
  return null;
}

// @portone/browser-sdk/v2 — 미리보기에서는 실제 결제창을 열지 않아요
export async function requestPayment() {
  return undefined;
}
