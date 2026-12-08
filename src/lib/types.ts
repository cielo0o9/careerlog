export type Category = "프로젝트" | "성과" | "교육·자격" | "리더십" | "수상";
export const CATEGORIES: Category[] = ["프로젝트", "성과", "교육·자격", "리더십", "수상"];

export interface Profile {
  name: string;
  title: string;
  role: string; // 직군
  years: string; // 연차
  status: string; // 지금 상황
  email: string;
  loggedIn: boolean;
  onboarded: boolean;
}

export interface CareerRecord {
  id: string;
  title: string;
  period: string;
  role: string;
  category: Category;
  problem: string;
  action: string;
  result: string;
  skills: string[];
  photo?: string; // /photos/*.jpg
  createdAt: string; // ISO
}

export interface SkillMatch {
  skill: string;
  score: number; // 0~100
  recordIds: string[];
}

export interface JobAnalysis {
  id: string;
  company: string;
  position: string;
  experienceYears: string;
  required: { skill: string; evidence: string }[];
  preferred: { skill: string; evidence: string }[];
  keywords: string[];
  source: string; // 링크 또는 본문 일부
  createdAt: string;
}

export interface Portfolio {
  id: string;
  jobId: string;
  company: string;
  position: string;
  matchScore: number;
  skills: SkillMatch[];
  gaps: string[];
  selectedRecordIds: string[];
  headline: string;
  summary: string;
  keyMetrics: { value: string; label: string }[];
  template: "케이스 스터디" | "심플" | "원페이지";
  paid: boolean;
  cover?: string;
  /** 민감 정보 가림 (금액·연락처 자동, 고객사명 등은 직접 입력) */
  redact?: { on: boolean; words: string[] };
  /** 링크가 있는 사람에게 공개 */
  isPublic?: boolean;
  createdAt: string;
}

export interface Payment {
  id: string;
  title: string;
  amount: number;
  method: string;
  createdAt: string;
}

export interface Notice {
  id: string;
  icon: string;
  title: string;
  body: string;
  href: string;
  unread: boolean;
  when: string;
}

export interface AppData {
  profile: Profile;
  records: CareerRecord[];
  jobs: JobAnalysis[];
  portfolios: Portfolio[];
  payments: Payment[];
  credits: number; // 남은 포트폴리오 이용권
  notices: Notice[];
  /** 주간 기록 알림 메일 받기 */
  weeklyMail?: boolean;
}

/** 기록하기(질문형) 결과 — AI 프롬프트 1의 출력 */
export interface OrganizedRecord {
  title: string;
  period: string;
  role: string;
  category: Category;
  problem: string;
  action: string;
  result: string;
  skills: string[];
  missing: string[];
  follow_up_question: string;
}

export const PRICES = { single: 9900, bundle3: 24900 } as const;
