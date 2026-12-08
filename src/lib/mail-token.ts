import { createHmac } from "node:crypto";

/** 수신 거부 링크용 서명 (CRON_SECRET 으로 만들어서 남이 위조할 수 없게) */
export const unsubToken = (userId: string) =>
  createHmac("sha256", process.env.CRON_SECRET || "dev").update(userId).digest("hex").slice(0, 24);
