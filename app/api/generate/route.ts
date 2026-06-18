import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import {
  buildPressReleasePrompt,
  buildNewsletterPrompt,
  buildSnsPrompt,
  buildBrunchPrompt,
  buildYoutubePrompt,
  buildImageGuidePrompt,
  buildQCReportPrompt,
} from "@/lib/prompts";
import type { Step0Data, Step1Data, Step2Data, Step3Data, GeneratedContent, OutputType } from "@/lib/types";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

async function callClaude(prompt: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");
  return content.text;
}

function extractJson(text: string): unknown {
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const source = codeBlock ? codeBlock[1] : text;
  const start = source.indexOf("{");
  const end = source.lastIndexOf("}");
  if (start === -1 || end === -1 || start >= end)
    throw new Error(`No JSON found in response: ${text.slice(0, 200)}`);
  return JSON.parse(source.slice(start, end + 1));
}

async function generateContent(
  outputType: OutputType,
  step0: Step0Data,
  step1: Step1Data,
  step2: Step2Data,
  step3: Step3Data
): Promise<Partial<GeneratedContent>> {
  switch (outputType) {
    case "press_release": {
      const raw = await callClaude(buildPressReleasePrompt(step0, step1, step2, step3));
      return { pressRelease: extractJson(raw) as GeneratedContent["pressRelease"] };
    }
    case "newsletter": {
      const raw = await callClaude(buildNewsletterPrompt(step0, step1, step2, step3));
      return { newsletter: extractJson(raw) as GeneratedContent["newsletter"] };
    }
    case "sns": {
      const raw = await callClaude(buildSnsPrompt(step0, step1, step2, step3));
      return { sns: extractJson(raw) as GeneratedContent["sns"] };
    }
    case "brunch": {
      const raw = await callClaude(buildBrunchPrompt(step0, step1, step2, step3));
      return { brunch: extractJson(raw) as GeneratedContent["brunch"] };
    }
    case "youtube": {
      const raw = await callClaude(buildYoutubePrompt(step0, step1, step2, step3));
      return { youtube: extractJson(raw) as GeneratedContent["youtube"] };
    }
    case "image_guide": {
      const raw = await callClaude(buildImageGuidePrompt(step0, step1, step2, step3));
      return { imageGuide: extractJson(raw) as GeneratedContent["imageGuide"] };
    }
    case "qc_report": {
      const raw = await callClaude(buildQCReportPrompt(step0, step1, step2, step3));
      return { qcReport: extractJson(raw) as GeneratedContent["qcReport"] };
    }
    default:
      return {};
  }
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요." },
      { status: 500 }
    );
  }

  let body: { step0: Step0Data; step1: Step1Data; step2: Step2Data; step3: Step3Data };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const { step0, step1, step2, step3 } = body;

  if (!step1.companyName || !step1.topic || !step1.keyFacts) {
    return NextResponse.json({ error: "회사명, 주제, 핵심 사실은 필수입니다." }, { status: 400 });
  }

  try {
    const outputTypes: OutputType[] =
      step3.outputTypes.includes("full_package")
        ? ["press_release", "newsletter", "sns", "brunch", "youtube", "image_guide"]
        : (step3.outputTypes.filter((t) => t !== "full_package") as OutputType[]);

    if (step3.includeQC && !outputTypes.includes("qc_report")) {
      outputTypes.push("qc_report");
    }

    const results = await Promise.allSettled(
      outputTypes.map((type) => generateContent(type, step0, step1, step2, step3))
    );

    const content: GeneratedContent = { generatedAt: new Date().toISOString() };

    results.forEach((result, idx) => {
      if (result.status === "fulfilled") {
        Object.assign(content, result.value);
      } else {
        console.error(`Failed to generate ${outputTypes[idx]}:`, result.reason);
      }
    });

    return NextResponse.json({ content });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "콘텐츠 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." },
      { status: 500 }
    );
  }
}
