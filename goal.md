# Goal — PR Flow AI

## 1. Project Summary
Claude AI 기반 PR(Public Relations) 콘텐츠 자동 생성 플랫폼.
기본 자료 한 번으로 보도자료, 뉴스레터, SNS, 브런치, 유튜브, 이미지 가이드, QC 검증 보고서를 일괄 생성.
https://pr-flow-ai-project.vercel.app/generator 서비스를 분석하여 로컬에 완성도 높은 버전 구축.

## 2. Problem
PR 담당자가 하나의 소식을 여러 채널에 배포하려면 각각 다른 형식으로 다시 써야 함 → 시간 낭비.

## 3. Target User
스타트업 마케터, PR 담당자, 1인 창업가, 브랜드 콘텐츠 팀.

## 4. Desired Outcome
- STEP 0-3 입력 → Claude AI 호출 → 7종 콘텐츠 패키지 생성
- 멀티채널 원클릭 배포 준비 완료

## 5. Scope (MVP)
- 랜딩 페이지 (마케팅)
- /generator 4단계 위저드
- API: /api/generate (Claude Haiku 호출)
- 7종 출력: 보도자료, 뉴스레터, SNS, 브런치, 유튜브, 이미지 가이드, QC 검증
- 준비도 점수 시스템
- 결과물 다운로드 (JSON)

## 6. Non-Scope (MVP)
- 회원가입/로그인
- 결과물 저장 DB
- PDF 내보내기
- 이메일 직접 발송
- 배포 자동화

## 7. Functional Requirements
- [x] FR-01: 랜딩 페이지
- [x] FR-02: STEP 0-3 위저드 UI
- [x] FR-03: 자료 기반 준비도 점수 (0-100점)
- [x] FR-04: 입력 완성도 (1-5 표시)
- [x] FR-05: Claude API 호출 — 7종 콘텐츠 병렬 생성
- [x] FR-06: Output Workspace 탭 뷰
- [x] FR-07: 콘텐츠 복사 버튼
- [x] FR-08: JSON 다운로드

## 8. Non-Functional Requirements
- 빌드 0 에러
- TypeScript strict mode
- 모바일 반응형 (TailwindCSS)
- Claude Haiku 기준 생성 시간 < 60초

## 9. Acceptance Criteria
- [x] AC-01: `npm run dev` 실행 후 localhost 접근 가능
- [x] AC-02: 빌드 성공 (next build)
- [ ] AC-03: ANTHROPIC_API_KEY 설정 후 콘텐츠 생성 동작
- [x] AC-04: 7종 출력 탭 정상 표시

## 10. Validation Criteria
1. `.env.local`에 `ANTHROPIC_API_KEY` 입력
2. `npm run dev` 실행
3. http://localhost:3000/generator 접속
4. STEP 1: 회사명, 주제, 핵심 사실 입력
5. STEP 3: 생성 버튼 클릭
6. 7종 콘텐츠 탭 확인

## 11. Final Deliverables
- `C:\Users\USER\Desktop\pr-flow-ai\` — 실행 가능한 Next.js 15 프로젝트
- 랜딩 페이지: /
- 생성 도구: /generator
- API: /api/generate (Claude Haiku SSE)
