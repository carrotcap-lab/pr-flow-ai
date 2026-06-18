import type { Step0Data, Step1Data, Step2Data, Step3Data, ToneStyle } from "./types";

const TONE_MAP: Record<ToneStyle, string> = {
  professional: "전문적이고 신뢰감 있는 어조",
  friendly: "친근하고 따뜻한 어조",
  authoritative: "권위있고 확신에 찬 어조",
  inspiring: "영감을 주고 동기부여하는 어조",
  casual: "캐주얼하고 대화체 어조",
  technical: "기술적이고 정밀한 어조",
};

function buildContext(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `
## 브랜드/콘텐츠 정보
- 회사명: ${s1.companyName}
- 주제: ${s1.topic}
- 목적: ${s1.purposes.join(", ")}
- 핵심 사실: ${s1.keyFacts}
- 독자 편익: ${s1.audienceBenefit}
- 예상 질문: ${s1.expectedQuestions}
- 필수 포함 문장: ${s1.requiredPhrases}
- 원문/배경: ${s1.rawContent}

## 전략 방향
- 뉴스 가치: ${s0.newsValue}
- 독자 질문: ${s0.audienceQuestions}
- 채널 전략: ${s0.channelStrategy}
- 콘텐츠 훅: ${s0.contentHook}

## 참고 자료
- URL 근거: ${s2.sources.map((s) => s.url).join(", ") || "없음"}
- 시장 맥락: ${s2.marketContextUrl || "없음"}
- 유튜브: ${s2.youtubeUrl || "없음"}

## 생성 설정
- 어조: ${TONE_MAP[s3.toneStyle]}
- 분량: ${s3.length === "concise" ? "간결" : s3.length === "standard" ? "표준" : "상세"}
`.trim();
}

export function buildPressReleasePrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 한국 PR 전문가입니다. 아래 정보로 언론 배포용 공식 보도자료를 작성하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "headline": "강력한 뉴스 헤드라인 (30자 이내)",
  "subheadline": "부제목 (50자 이내)",
  "dateline": "서울, 2026년 6월 18일",
  "leadParagraph": "핵심 내용 리드 단락 (누가/무엇을/왜/어디서/언제/어떻게)",
  "bodyParagraphs": ["본문 단락1", "본문 단락2", "본문 단락3"],
  "quote": "대표 인용문",
  "quoteAttribution": "직책, 이름",
  "boilerplate": "회사 소개 3-4문장",
  "contactInfo": "PR 담당: 홍길동 | pr@company.com | 02-0000-0000",
  "imageCaption": "대표 이미지 캡션 제안"
}`;
}

export function buildNewsletterPrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 이메일 마케팅 전문가입니다. 아래 정보로 고객 뉴스레터를 작성하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "subject": "이메일 제목 (클릭율 최적화, 50자 이내)",
  "preheader": "프리헤더 텍스트 (50자 이내)",
  "greeting": "안녕하세요, [독자]님!",
  "mainContent": "본문 내용 (고객 관점 해석, 마크다운 사용 가능)",
  "ctaText": "CTA 버튼 텍스트",
  "closing": "마무리 문장"
}`;
}

export function buildSnsPrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 SNS 콘텐츠 전략가입니다. 아래 정보로 각 플랫폼에 최적화된 SNS 콘텐츠를 작성하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "instagram": "인스타그램용 게시물 (이모지 포함, 감성적)",
  "facebook": "페이스북용 게시물 (스토리텔링 형식)",
  "threads": "스레드용 게시물 (간결하고 대화체)",
  "kakao": "카카오 채널용 게시물 (친근한 어조)",
  "hashtags": ["해시태그1", "해시태그2", "해시태그3", "해시태그4", "해시태그5"]
}`;
}

export function buildBrunchPrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 에디토리얼 작가입니다. 아래 정보로 브런치 스타일 에세이형 콘텐츠를 작성하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "title": "브런치 제목 (감성적이고 클릭 유도)",
  "subtitle": "부제목",
  "content": "본문 (마크다운 지원, 에디토리얼 스타일, 800-1500자)",
  "tags": ["태그1", "태그2", "태그3"]
}`;
}

export function buildYoutubePrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 유튜브 SEO 전문가입니다. 아래 정보로 유튜브 영상 메타데이터를 최적화하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "title": "유튜브 제목 (검색 최적화, 클릭율 높은, 60자 이내)",
  "description": "영상 설명 (SEO 최적화, 핵심 링크 포함, 500자 이내)",
  "tags": ["태그1", "태그2", "태그3", "태그4", "태그5"],
  "chapters": ["00:00 인트로", "01:30 주요 내용", "05:00 마무리"]
}`;
}

export function buildImageGuidePrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 비주얼 커뮤니케이션 전문가입니다. 아래 정보로 이미지/비주얼 활용 가이드를 작성하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "mainImageConcept": "대표 이미지 컨셉 설명",
  "thumbnailGuide": "썸네일 제작 가이드 (색상, 텍스트, 구도)",
  "infographicIdeas": ["인포그래픽 아이디어1", "인포그래픽 아이디어2", "인포그래픽 아이디어3"],
  "socialImageSpecs": "SNS별 이미지 스펙 (인스타 1:1/4:5, 스토리 9:16, OG 1200x630)"
}`;
}

export function buildQCReportPrompt(s0: Step0Data, s1: Step1Data, s2: Step2Data, s3: Step3Data): string {
  return `당신은 PR 품질 검수 전문가입니다. 아래 콘텐츠의 사실 확인, 리스크 분석, 법적 검토를 수행하세요.

${buildContext(s0, s1, s2, s3)}

아래 JSON 형식으로만 응답하세요:
{
  "factChecklist": [
    {"claim": "검증할 주장", "status": "verified", "notes": "비고"},
    {"claim": "검증 필요 항목", "status": "needs_review", "notes": "확인 필요"}
  ],
  "riskAnalysis": ["리스크 항목1", "리스크 항목2"],
  "legalConsiderations": ["법적 고려사항1", "법적 고려사항2"],
  "overallScore": 80,
  "recommendations": ["개선 권고사항1", "개선 권고사항2"]
}`;
}
