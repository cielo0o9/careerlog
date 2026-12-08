/**
 * 메일 보내기 (Resend). RESEND_API_KEY 가 없으면 보내지 않고 false.
 * 보내는 주소 MAIL_FROM 예: "핏폴리오 <hello@fitfolio.kr>" (Resend에서 도메인 인증 필요)
 */
export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.MAIL_FROM || "핏폴리오 <onboarding@resend.dev>", to, subject, html }),
  });
  return res.ok;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** 주간 기록 알림 메일 본문 */
export function weeklyMailHtml({ name, thisWeek, total, site, unsubscribe }: { name: string; thisWeek: number; total: number; site: string; unsubscribe: string }) {
  const hello = name ? `${esc(name)}님,` : "안녕하세요,";
  const line = thisWeek > 0
    ? `지난주에 기록 ${thisWeek}개를 남겼어요. 지금까지 쌓인 경험은 ${total}개예요.`
    : `지난주에는 기록이 없었어요. 5분이면 한 주를 정리할 수 있어요.`;
  return `<!doctype html><html lang="ko"><body style="margin:0;background:#F5F6FA;font-family:Pretendard,-apple-system,'Apple SD Gothic Neo',sans-serif;color:#1E1B4B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:480px;background:#fff;border-radius:16px;padding:32px" cellpadding="0" cellspacing="0"><tr><td>
<p style="margin:0 0 4px;font-size:13px;color:#4F46E5;font-weight:700">핏폴리오 주간 기록</p>
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.4">${hello} 이번 주에 한 일을 남겨볼까요?</h1>
<p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#4E5368">${line}</p>
<a href="${site}/record" style="display:inline-block;background:#4F46E5;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 22px;border-radius:12px">이번 주 기록하기</a>
<p style="margin:28px 0 0;font-size:12px;color:#9095A8;line-height:1.6">AI 질문 5개에 답하면 문제·행동·성과로 정리돼요.<br>
더 받지 않으려면 <a href="${unsubscribe}" style="color:#9095A8">수신 거부</a>를 눌러주세요.</p>
</td></tr></table></td></tr></table></body></html>`;
}
