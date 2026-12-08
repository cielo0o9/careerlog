# 핏폴리오 (Fitfolio)

AI 질문에 답만 하면 쌓이는 경력 기록으로, 공고 하나만 넣으면 맞춤 포트폴리오를 만들어주는 웹앱입니다.
PC에서는 웹 화면, 휴대폰에서는 앱 화면으로 보이는 반응형 웹앱 하나로 만들었어요.

## 지금 되는 것

- 랜딩 페이지와 사전 신청
- 로그인 → 프로필 설정 → 이력서 업로드 → 찾은 경험 확인 → 홈
- AI 질문형 기록하기 → 정리 결과 저장 → 기록 보관함, 기록 상세(수정·삭제)
- 공고 붙여넣기 → 요구 역량 분석 → 매칭도와 추천 경험 → 포트폴리오 생성
- 포트폴리오 미리보기(문장 바로 수정) → 결제(테스트) → PDF 저장(브라우저 인쇄)
- 내 정보, 설정(프로필·데이터 내보내기·계정 삭제), 리포트, 검색, 알림, 약관

## 키가 없을 때와 있을 때

| 기능 | 키 없음 (지금) | 키 넣으면 |
| --- | --- | --- |
| AI 정리·공고 분석·매칭·이력서 읽기 | 샘플 결과 | Claude가 실제로 처리 (`ANTHROPIC_API_KEY`) |
| 데이터 저장 | 내 브라우저에만 저장 | Supabase에 저장 (연결 작업 필요, CLAUDE.md 참고) |
| 사전 신청 | 서버 로그에만 기록 | Supabase `waitlist` 테이블에 저장 |
| 결제 | 테스트 결제 | KG이니시스 + 간편결제, 포트원으로 연동 (사업자등록 후) |

## 내 컴퓨터에서 실행

1. [Node.js](https://nodejs.org) 20 이상 설치
2. 이 폴더에서 터미널을 열고:
   ```bash
   npm install
   cp .env.example .env.local   # 키 넣을 때만
   npm run dev
   ```
3. 브라우저에서 http://localhost:3000 열기

## 배포 (Vercel)

1. GitHub에 새 저장소를 만들고 이 폴더를 올려요.
2. Vercel > Add New Project > 그 저장소 선택 > Deploy
3. Vercel > Project > Settings > Environment Variables 에 `.env.example` 의 값을 넣고 다시 배포해요.

## Supabase 준비

1. Supabase 프로젝트 > SQL Editor 에 `supabase/schema.sql` 을 붙여넣고 Run
2. Project Settings > API 에서 URL과 anon key를 복사해 환경변수에 넣기
3. 로그인·데이터 저장 연결은 Claude Code에 "CLAUDE.md의 Supabase 연결을 진행해줘"라고 요청하면 돼요.

## 폴더 구조

```
src/app/page.tsx              랜딩 페이지
src/app/login, onboarding     로그인과 가입 단계
src/app/(app)/...             로그인 후 화면 (홈, 기록, 공고, 포트폴리오, 내 정보)
src/app/api/ai/...            AI 호출 (Claude, 키 없으면 샘플)
src/lib/prompts.ts            AI 프롬프트 3+1개
src/lib/store.tsx             데이터 저장소 (지금은 localStorage)
supabase/schema.sql           DB 설계와 보안 규칙
```
