# CLAUDE.md — 핏폴리오 개발 안내 (Claude Code용)

이 파일은 Claude Code가 이 프로젝트를 이어서 개발할 때 읽는 안내서입니다.

## 제품
- 한 줄 정의: AI 질문에 답만 하면 쌓이는 경력 기록으로, 공고 하나만 넣으면 맞춤 포트폴리오를 만들어주는 앱
- 타겟: 이직 준비 중인 3~7년 차 직장인(1차), 취업 준비생(2차)
- 가격: 기록 무료, 포트폴리오 1건 9,900원, 3건 묶음 24,900원, 사전 신청자 첫 1건 무료
- 디자인 기준: 인디고 #4F46E5 / 네이비 #1E1B4B / 배경 #F5F6FA, 글꼴 Pretendard, 3D 아이콘(`src/lib/icons3d-data.ts`)

## 기술
- Next.js 16 App Router + TypeScript, 스타일은 `src/app/globals.css` 의 유틸 클래스와 인라인 스타일
- 반응형: 900px 이상은 사이드바, 미만은 하단 메뉴 (`src/components/AppShell.tsx`)
- AI: `src/app/api/ai/*` → `src/lib/ai-server.ts` 의 `askClaudeJSON`. 키가 없거나 실패하면 `mock*` 함수로 대체
- 데이터: `src/lib/store.tsx` (localStorage). 화면은 모두 `useStore()` 만 사용

## 규칙
- AI는 사용자가 입력한 기록에 없는 성과·숫자를 만들면 안 된다. 프롬프트와 `api/ai/match` 의 id 필터를 유지할 것
- 화면 문구는 한국어 해요체, 짧게
- 새 화면은 PC(1440)와 모바일(390) 둘 다 확인
- 기능을 더하기 전에 기획 문서의 "새 기능 점검 순서"를 따를 것

## 다음 작업 1: Supabase 연결
1. `supabase/schema.sql` 이 실행되어 있는지 확인
2. 로그인: `src/app/login/page.tsx` 의 `login()` 을 Supabase Auth 로 교체
   - 이메일: `supabase().auth.signInWithOtp({ email })` 또는 비밀번호 방식
   - 카카오·구글: Supabase > Authentication > Providers 에서 설정 후 `signInWithOAuth`
3. 데이터: `src/lib/store.tsx` 의 load/save 를 Supabase 테이블 읽기·쓰기로 교체
   - 로그인 전에는 지금처럼 localStorage, 로그인 후에는 Supabase
   - 테이블 컬럼은 snake_case, 앱 타입은 camelCase 이므로 변환 함수를 둘 것
4. `(app)` 레이아웃에 로그인 확인을 넣어 비로그인 시 `/login` 으로 보내기
5. 공개 링크: `/p/[id]` 화면은 만들어 둠(지금은 이 기기 데이터에서 찾음). Supabase에서 `is_public and paid` 인 포트폴리오를 읽도록 바꾸기

## 다음 작업 2: 결제 연결 (사업자등록·통신판매업 신고 후)
- 결제 대행사: KG이니시스 (국내 점유율 1위, 가장 많이 쓰는 표준). 카카오페이·네이버페이·토스페이 등 간편결제도 이니시스 계약으로 함께 신청
- 연동: 포트원(PortOne) V2 브라우저 SDK `@portone/browser-sdk` 로 이니시스 채널을 호출. 나중에 대행사를 바꿔도 코드 수정 최소
- `src/app/(app)/pay/[id]/page.tsx` 의 `pay()` 호출 부분을 `PortOne.requestPayment({ storeId, channelKey, paymentId, orderName, totalAmount, currency: "KRW", payMethod })` 로 교체. 결제수단 버튼(카카오페이·네이버페이·토스페이·카드)은 payMethod/easyPay 값으로 매핑
- 승인 확인은 반드시 서버 라우트(`/api/pay/confirm`)에서 `PORTONE_API_SECRET` 으로 결제 단건 조회 후 금액 검증, 성공 시 `payments` 기록·`profiles.credits`·`portfolios.paid` 갱신
- 금액은 클라이언트 값을 믿지 말고 서버에서 plan 으로 다시 계산
- 웹훅(`/api/pay/webhook`)도 받아서 창을 닫아버린 결제도 놓치지 않기

## 다음 작업 3: 품질
- PDF: 지금은 `window.print()` + 인쇄 CSS. 필요하면 서버 PDF 생성으로 교체
- 템플릿 3종은 `src/components/PortfolioDoc.tsx` (미리보기·공개 페이지·PDF 공용)
- 민감 정보 가림: `src/lib/redact.ts` (금액·연락처 자동, 고객사명 등은 사용자가 입력)
- 사업자 정보: `src/lib/company.ts` 를 채우면 사이트 하단·약관에 표시
- 남은 것: 주간 기록 알림(이메일)

## 미리보기 (Claude 안에서 보기)
- `npm run preview:build` → `preview/out` (index.html, app.js, photos/)
- 앱 화면 코드를 그대로 묶고, next/link·next/navigation 은 `preview/shims` 로 바꿔 끼움. /api 요청은 브라우저 안에서 샘플 응답
- 미리보기 창에서는 PDF 저장·파일 내려받기가 막혀 있어 안내 문구로 대신함
