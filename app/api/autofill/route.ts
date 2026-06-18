import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function callClaude(prompt: string): Promise<string> {
  const msg = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });
  const c = msg.content[0];
  if (c.type !== "text") throw new Error("Unexpected type");
  return c.text;
}

function extractJson(text: string): unknown {
  // markdown code block 안의 JSON 추출
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const source = codeBlock ? codeBlock[1] : text;

  // 가장 바깥쪽 {} 블록 추출
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start === -1 || end === -1 || start >= end)
    throw new Error(`No JSON found in response: ${text.slice(0, 200)}`);

  return JSON.parse(source.slice(start, end + 1));
}

// STEP 0 : 메인 프롬프트 → 전략 4개 필드
function buildStrategyPrompt(mainPrompt: string): string {
  return `당신은 한국 PR 전략 전문가입니다. 아래 홍보 요청을 분석하여 PR 전략을 수립해주세요.

홍보 요청: "${mainPrompt}"

아래 JSON 형식으로만 응답하세요 (설명 없이 JSON만):
{
  "newsValue": "이 홍보가 왜 지금 뉴스가 되어야 하는지 — 시의성, 중요성, 독창성 (2-3문장)",
  "audienceQuestions": "독자/기자가 가장 궁금해할 핵심 질문 2-3가지",
  "channelStrategy": "최적의 배포 채널과 순서 추천 (언론/SNS/뉴스레터 등)",
  "contentHook": "독자의 주목을 끌 핵심 후크 — 충격적 통계, 역발상, 감성 포인트 등"
}`;
}

// STEP 1 : 메인 프롬프트 + 회사명 + 주제 → 나머지 기본 정보 필드
function buildBasicInfoPrompt(
  mainPrompt: string,
  companyName: string,
  topic: string
): string {
  return `당신은 한국 PR 콘텐츠 전문가입니다. 아래 정보를 바탕으로 PR 콘텐츠 제작에 필요한 세부 정보를 생성해주세요.

홍보 요청: "${mainPrompt}"
회사/브랜드: ${companyName}
주제: ${topic}

아래 JSON 형식으로만 응답하세요 (설명 없이 JSON만):
{
  "purposes": ["media_coverage", "branding"],
  "keyFacts": "구체적인 수치, 날짜, 검증 가능한 사실 3-4가지 (추정이 아닌 합리적 예시로 작성)",
  "audienceBenefit": "독자/고객이 얻는 실질적 이점 2-3가지",
  "expectedQuestions": "기자나 독자가 물어볼 예상 질문 3가지",
  "requiredPhrases": "반드시 포함해야 할 핵심 키워드나 문장",
  "rawContent": "홍보 배경, 서비스/제품 설명, 차별화 포인트를 담은 배경 내용 (300자 이상)"
}

purposes는 다음 값 중에서만 선택: media_coverage, seo_traffic, lead_generation, branding, investor_relations, recruitment`;
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY 미설정" }, { status: 500 });
  }

  let body: {
    target: "strategy" | "basicInfo";
    mainPrompt: string;
    companyName?: string;
    topic?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 });
  }

  const { target, mainPrompt, companyName = "", topic = "" } = body;

  if (!mainPrompt?.trim()) {
    return NextResponse.json({ error: "홍보 내용을 입력해주세요." }, { status: 400 });
  }

  try {
    if (target === "strategy") {
      const raw = await callClaude(buildStrategyPrompt(mainPrompt));
      const result = extractJson(raw);
      return NextResponse.json({ result });
    }

    if (target === "basicInfo") {
      if (!companyName.trim() || !topic.trim()) {
        return NextResponse.json(
          { error: "회사명과 주제를 먼저 입력해주세요." },
          { status: 400 }
        );
      }
      const raw = await callClaude(buildBasicInfoPrompt(mainPrompt, companyName, topic));
      const result = extractJson(raw);
      return NextResponse.json({ result });
    }

    return NextResponse.json({ error: "target은 strategy 또는 basicInfo여야 합니다." }, { status: 400 });
  } catch (e) {
    console.error("Autofill error:", e);
    return NextResponse.json({ error: "자동 채우기 중 오류가 발생했습니다." }, { status: 500 });
  }
}
