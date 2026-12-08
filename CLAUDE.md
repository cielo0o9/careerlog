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

## 계정·결제 연결 (코드 완료, 키만 넣으면 켜짐)
- 설정 순서와 화면별 안내는 Claude Docs "핏폴리오 출시 설정 가이드" 참고. 환경 변수 목록은 `.env.example`
- 로그인: `src/lib/auth.ts` (카카오·구글 OAuth, 이메일 로그인/가입, 비밀번호 재설정) → 돌아오는 곳 `/auth/callback`, 재설정 `/login/reset`
- 데이터: `src/lib/store.tsx` + `src/lib/sync.ts`. Supabase 키가 없으면 localStorage, 있으면 로그인 후 계정 저장. 첫 로그인 때 이 기기 기록을 계정으로 옮김
- 로그인 확인: `AppShell` 이 계정 저장 모드에서 비로그인이면 `/login` 으로 보냄
- 공개 링크 `/p/[id]`: DB 함수 `public_portfolio()` 로 읽음 (결제·공개인 것만)
- 크레딧·결제 여부는 사용자가 못 바꿈(트리거). 서버 함수 `apply_payment`, `use_credit` 로만 변경
- 결제: `src/app/(app)/pay/[id]` → 포트원 결제창 → `/api/pay/confirm` 이 포트원에 재조회해 금액 확인 후 반영. `/api/pay/webhook` 도 같은 방식. 포트원 키가 없고 Supabase도 없으면 테스트 결제, Supabase만 있으면 결제 막음
- AI 사용량: `src/lib/rate-limit.ts` (하루 AI_DAILY_LIMIT회, 접속 주소 기준)
- 주간 메일: `vercel.json` 크론 → `/api/cron/weekly` (Resend). 수신 거부 `/api/mail/unsubscribe`
- 계정 삭제: `/api/account/delete` (service role 로 auth 사용자 삭제 → 기록 cascade)

## 다음 작업 3: 품질
- PDF: 지금은 `window.print()` + 인쇄 CSS. 필요하면 서버 PDF 생성으로 교체
- 템플릿 3종은 `src/components/PortfolioDoc.tsx` (미리보기·공개 페이지·PDF 공용)
- 민감 정보 가림: `src/lib/redact.ts` (금액·연락처 자동, 고객사명 등은 사용자가 입력)
- 사업자 정보: `src/lib/company.ts` 를 채우면 사이트 하단·약관에 표시

## 미리보기 (Claude 안에서 보기)
- `npm run preview:build` → `preview/out` (index.html, app.js, photos/)
- 앱 화면 코드를 그대로 묶고, next/link·next/navigation 은 `preview/shims` 로 바꿔 끼움. /api 요청은 브라우저 안에서 샘플 응답
- 미리보기 창에서는 PDF 저장·파일 내려받기가 막혀 있어 안내 문구로 대신함
