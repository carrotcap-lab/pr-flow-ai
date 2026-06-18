"use client";

import { useState } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { ContentPurpose } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  Building2,
  Sparkles,
  RefreshCw,
} from "lucide-react";

const PURPOSES: { value: ContentPurpose; label: string; emoji: string }[] = [
  { value: "media_coverage", label: "언론 노출", emoji: "📰" },
  { value: "seo_traffic", label: "검색 유입", emoji: "🔍" },
  { value: "lead_generation", label: "리드 확보", emoji: "🎯" },
  { value: "branding", label: "브랜딩", emoji: "✨" },
  { value: "investor_relations", label: "투자자 대상", emoji: "💼" },
  { value: "recruitment", label: "채용", emoji: "👥" },
];

export function Step1BasicInfo() {
  const step1 = useGeneratorStore((s) => s.step1);
  const mainPrompt = useGeneratorStore((s) => s.mainPrompt);
  const isAutofilling = useGeneratorStore((s) => s.isAutofilling);
  const updateStep1 = useGeneratorStore((s) => s.updateStep1);
  const setStep = useGeneratorStore((s) => s.setStep);
  const setAutofilling = useGeneratorStore((s) => s.setAutofilling);

  const [error, setError] = useState<string | null>(null);

  const togglePurpose = (purpose: ContentPurpose) => {
    const exists = step1.purposes.includes(purpose);
    if (exists) {
      updateStep1({ purposes: step1.purposes.filter((p) => p !== purpose) });
    } else {
      updateStep1({ purposes: [...step1.purposes, purpose] });
    }
  };

  const hasAutoFilled =
    step1.keyFacts || step1.audienceBenefit || step1.expectedQuestions || step1.rawContent;

  const handleAutofill = async () => {
    if (!step1.companyName.trim() || !step1.topic.trim()) {
      setError("회사/브랜드명과 주제를 먼저 입력해주세요.");
      return;
    }
    setError(null);
    setAutofilling(true);
    try {
      const res = await fetch("/api/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "basicInfo",
          mainPrompt: mainPrompt || step1.topic,
          companyName: step1.companyName,
          topic: step1.topic,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const r = data.result as Record<string, unknown>;

      // Claude가 array를 반환할 수도 있으므로 string으로 강제 변환
      const toStr = (v: unknown, fallback: string): string => {
        if (v === null || v === undefined) return fallback;
        if (typeof v === "string") return v;
        if (Array.isArray(v)) return v.join("\n");
        return String(v);
      };

      const newPurposes: ContentPurpose[] =
        Array.isArray(r.purposes) && r.purposes.length > 0
          ? (r.purposes as ContentPurpose[])
          : step1.purposes;

      updateStep1({
        purposes: newPurposes,
        keyFacts: toStr(r.keyFacts, step1.keyFacts),
        audienceBenefit: toStr(r.audienceBenefit, step1.audienceBenefit),
        expectedQuestions: toStr(r.expectedQuestions, step1.expectedQuestions),
        requiredPhrases: toStr(r.requiredPhrases, step1.requiredPhrases),
        rawContent: toStr(r.rawContent, step1.rawContent),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setAutofilling(false);
    }
  };

  const isValid = step1.companyName && step1.topic;

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
        <Building2 size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-blue-800">기본 정보</p>
          <p className="text-xs text-blue-700 mt-0.5">
            회사명과 주제만 입력하면 AI가 나머지를 자동으로 채웁니다
          </p>
        </div>
      </div>

      {/* 필수 입력 2개 */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="회사 / 브랜드명 ✱"
          placeholder="예: 크리에이티브랩"
          value={step1.companyName}
          onChange={(e) => updateStep1({ companyName: e.target.value })}
        />
        <Input
          label="콘텐츠 주제 ✱"
          placeholder="예: AI 기반 채용 솔루션 출시"
          value={step1.topic}
          onChange={(e) => updateStep1({ topic: e.target.value })}
        />
      </div>

      {error && (
        <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {/* AI 자동 채우기 버튼 */}
      <Button
        onClick={handleAutofill}
        loading={isAutofilling}
        disabled={!step1.companyName.trim() || !step1.topic.trim() || isAutofilling}
        className="w-full gap-2"
        size="lg"
      >
        <Sparkles size={16} />
        {isAutofilling ? "AI가 정보를 채우는 중..." : "AI 정보 자동 채우기"}
      </Button>

      {/* 구분선 */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400 font-medium">상세 정보 (자동 채움 또는 직접 입력)</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* 콘텐츠 목적 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">콘텐츠 목적</label>
          {step1.purposes.length > 0 && (
            <button
              onClick={() => updateStep1({ purposes: [] })}
              className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
            >
              <RefreshCw size={11} /> 초기화
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {PURPOSES.map((p) => (
            <button
              key={p.value}
              onClick={() => togglePurpose(p.value)}
              className={cn(
                "flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all",
                step1.purposes.includes(p.value)
                  ? "bg-accent-600 text-white border-accent-600 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-accent-300 hover:bg-accent-50"
              )}
            >
              <span>{p.emoji}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      <Textarea
        label="핵심 사실"
        placeholder={
          isAutofilling
            ? "AI가 입력 중..."
            : "검증된 숫자, 날짜, 구체적 사실\n예: 2026년 6월 출시, 누적 사용자 50만명"
        }
        value={step1.keyFacts}
        onChange={(e) => updateStep1({ keyFacts: e.target.value })}
        rows={3}
        hint="구체적인 수치와 사실일수록 AI가 더 정확한 콘텐츠를 생성합니다"
      />

      <Textarea
        label="독자 편익"
        placeholder={isAutofilling ? "AI가 입력 중..." : "이 내용이 독자/고객에게 어떤 이점을 주나요?"}
        value={step1.audienceBenefit}
        onChange={(e) => updateStep1({ audienceBenefit: e.target.value })}
        rows={2}
      />

      <Textarea
        label="예상 질문"
        placeholder={isAutofilling ? "AI가 입력 중..." : "기자나 독자가 물어볼 만한 질문들"}
        value={step1.expectedQuestions}
        onChange={(e) => updateStep1({ expectedQuestions: e.target.value })}
        rows={2}
      />

      <Input
        label="필수 포함 문장"
        placeholder={isAutofilling ? "AI가 입력 중..." : "반드시 포함되어야 할 키워드나 문장"}
        value={step1.requiredPhrases}
        onChange={(e) => updateStep1({ requiredPhrases: e.target.value })}
      />

      <Textarea
        label="원문 / 배경 자료"
        placeholder={
          isAutofilling
            ? "AI가 입력 중..."
            : "기존 보도자료, 내부 문서, 제품 소개서 등 참고할 원문을 붙여넣거나 AI가 자동으로 채웁니다."
        }
        value={step1.rawContent}
        onChange={(e) => updateStep1({ rawContent: e.target.value })}
        rows={4}
        hint="원문이 있으면 AI가 더 일관된 콘텐츠를 생성합니다"
      />

      {!hasAutoFilled && !isAutofilling && (
        <p className="text-xs text-center text-gray-400">
          상세 정보 없이 다음으로 넘어가도 됩니다 (AI가 생성 시 보완합니다)
        </p>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={() => setStep(0)} className="gap-2">
          <ChevronLeft size={16} />
          이전: 전략 수립
        </Button>
        <Button onClick={() => setStep(2)} disabled={!isValid} className="gap-2">
          다음: 참고 자료
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
