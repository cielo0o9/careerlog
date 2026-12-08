/**
 * 결제 공통 값 (서버·화면 같이 씀)
 * 금액은 화면에서 보낸 값을 믿지 않고, 서버가 plan 으로 다시 계산해요.
 */
import { PRICES } from "./types";

export type Plan = "single" | "bundle3";
export const PLAN_AMOUNT: Record<Plan, number> = { single: PRICES.single, bundle3: PRICES.bundle3 };
export const PLAN_NAME: Record<Plan, string> = { single: "핏폴리오 포트폴리오 1건", bundle3: "핏폴리오 포트폴리오 3건 묶음" };
export const isPlan = (v: unknown): v is Plan => v === "single" || v === "bundle3";

/** 결제 화면의 버튼 → 포트원 결제수단 */
export const METHODS = [
  { label: "카카오페이", payMethod: "EASY_PAY", easyPayProvider: "KAKAOPAY" },
  { label: "네이버페이", payMethod: "EASY_PAY", easyPayProvider: "NAVERPAY" },
  { label: "토스페이", payMethod: "EASY_PAY", easyPayProvider: "TOSSPAY" },
  { label: "신용·체크카드", payMethod: "CARD" },
] as const;
export type MethodLabel = (typeof METHODS)[number]["label"];

/** 결제에 함께 실어 보내는 값 (웹훅에서도 이걸로 누구 결제인지 알아요) */
export type PayCustomData = { userId?: string; portfolioId: string; plan: Plan; method: string };
