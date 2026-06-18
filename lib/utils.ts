import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Step1Data, Step2Data, Step3Data, ReadinessScore, ReadinessLevel } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function safeStr(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.join(" ");
  return String(v);
}

export function calculateReadiness(
  step1: Step1Data,
  step2: Step2Data
): ReadinessScore {
  let confirmedFacts = 0;
  let urlSources = 0;
  let mediaAssets = 0;

  const keyFacts = safeStr(step1.keyFacts);
  const audienceBenefit = safeStr(step1.audienceBenefit);
  const rawContent = safeStr(step1.rawContent);

  // 확인된 사실 (최대 50점)
  if (keyFacts.trim().length > 50) confirmedFacts += 30;
  else if (keyFacts.trim().length > 20) confirmedFacts += 20;
  else if (keyFacts.trim().length > 0) confirmedFacts += 10;

  if (audienceBenefit.trim().length > 10) confirmedFacts += 10;
  if (rawContent.trim().length > 50) confirmedFacts += 10;
  confirmedFacts = Math.min(confirmedFacts, 50);

  // URL 근거 (최대 30점)
  const validSources = step2.sources.filter(
    (s) => s.url.startsWith("http") || s.url.startsWith("www")
  );
  urlSources += Math.min(validSources.length * 10, 20);
  if (step2.marketContextUrl.trim().length > 0) urlSources += 10;
  urlSources = Math.min(urlSources, 30);

  // 미디어 자료 (최대 20점)
  if (step2.youtubeUrl.trim().length > 0) mediaAssets += 20;
  mediaAssets = Math.min(mediaAssets, 20);

  const total = confirmedFacts + urlSources + mediaAssets;

  let level: ReadinessLevel;
  if (total >= 80) level = "excellent";
  else if (total >= 50) level = "good";
  else if (total >= 25) level = "basic";
  else level = "insufficient";

  return { total, level, breakdown: { confirmedFacts, urlSources, mediaAssets } };
}

export function getInputCompleteness(
  step1: Step1Data,
  step2: Step2Data,
  step3: Step3Data
): { filled: number; total: number; items: { label: string; done: boolean }[] } {
  const items = [
    { label: "회사 / 브랜드명", done: safeStr(step1.companyName).trim().length > 0 },
    { label: "콘텐츠 주제", done: safeStr(step1.topic).trim().length > 0 },
    { label: "콘텐츠 목적", done: Array.isArray(step1.purposes) && step1.purposes.length > 0 },
    { label: "핵심 사실", done: safeStr(step1.keyFacts).trim().length > 0 },
    { label: "독자 편익", done: safeStr(step1.audienceBenefit).trim().length > 0 },
    { label: "원문 / 배경 자료", done: safeStr(step1.rawContent).trim().length > 0 },
    {
      label: "참고 자료",
      done: step2.sources.length > 0 || step2.marketContextUrl.trim().length > 0,
    },
    {
      label: "출력 형식 선택",
      done:
        step3.outputTypes.length > 0 &&
        !(step3.outputTypes.length === 1 && step3.outputTypes[0] === "full_package"),
    },
  ];

  const filled = items.filter((i) => i.done).length;
  return { filled, total: items.length, items };
}
