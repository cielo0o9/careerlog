import type { AppData } from "./types";

/** 처음 접속하면 보이는 샘플 데이터. 설정 > 샘플 데이터로 초기화에서 되돌릴 수 있어요. */
export function seedData(): AppData {
  return {
    profile: {
      name: "김지민",
      title: "Product Designer",
      role: "디자이너",
      years: "3~7년",
      status: "이직 준비 중",
      email: "jimin@example.com",
      loggedIn: false,
      onboarded: false,
    },
    records: [
      {
        id: "r1", title: "결제 화면 개편", period: "2026.10 ~ 2026.12", role: "리드 디자이너", category: "프로젝트",
        problem: "결제 단계에서 이탈이 늘어남", action: "결제 화면 UI와 입력 단계를 개편함", result: "이탈률 12%p 감소",
        skills: ["UX 개선", "전환율", "사용자 리서치"], photo: "/photos/design-screen.jpg", createdAt: "2026-12-05T10:00:00+09:00",
      },
      {
        id: "r2", title: "온보딩 개편 런칭", period: "2026.08 ~ 2026.11", role: "프로덕트 디자이너", category: "성과",
        problem: "가입 후 첫 주에 이탈하는 사용자가 많음", action: "온보딩을 3단계로 재구성하고 첫 행동을 안내함", result: "전환율 18% → 24%",
        skills: ["그로스", "UX 개선", "데이터 분석"], photo: "/photos/team.jpg", createdAt: "2026-12-02T10:00:00+09:00",
      },
      {
        id: "r3", title: "디자인 시스템 구축", period: "2025.03 ~ 2025.09", role: "디자인 시스템 담당", category: "프로젝트",
        problem: "화면마다 컴포넌트가 달라 작업 속도가 느림", action: "컴포넌트 120개를 정리하고 문서화함", result: "신규 화면 제작 시간 단축",
        skills: ["디자인 시스템", "협업"], photo: "/photos/color-work.jpg", createdAt: "2025-09-30T10:00:00+09:00",
      },
      {
        id: "r4", title: "분기 팀 회고 진행", period: "2026.11", role: "퍼실리테이터", category: "리더십",
        problem: "팀 내 의견 공유가 부족함", action: "6명 팀의 분기 회고를 설계하고 진행함", result: "개선 과제 5개 도출",
        skills: ["리더십", "협업"], createdAt: "2026-11-21T10:00:00+09:00",
      },
      {
        id: "r5", title: "UX 리서치 과정 수료", period: "2026.11", role: "수강생", category: "교육·자격",
        problem: "정량 리서치 역량이 부족함", action: "8주 온라인 UX 리서치 과정을 수료함", result: "설문 설계와 분석 프로젝트 완료",
        skills: ["사용자 리서치", "데이터 분석"], photo: "/photos/notebook.jpg", createdAt: "2026-11-14T10:00:00+09:00",
      },
    ],
    jobs: [],
    portfolios: [],
    payments: [],
    credits: 0,
    notices: [
      { id: "n1", icon: "bell", title: "이번 주 기록할 시간이에요", body: "질문 3개면 끝나요. 이번 주 가장 의미 있었던 일은?", href: "/record", unread: true, when: "오늘 9:00" },
      { id: "n2", icon: "spark", title: "AI가 성과 문장을 다듬었어요", body: "결제 화면 개편 기록을 확인해 보세요", href: "/records/r1", unread: true, when: "12월 5일" },
      { id: "n3", icon: "award", title: "6주 연속 기록을 달성했어요", body: "꾸준함도 커리어예요", href: "/profile", unread: false, when: "12월 4일" },
    ],
  };
}
