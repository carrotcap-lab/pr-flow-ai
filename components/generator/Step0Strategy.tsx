"use client";

import { useState } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import {
  Sparkles,
  ChevronRight,
  Lightbulb,
  Target,
  Map,
  Zap,
  RefreshCw,
  MessageSquarePlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "스타트업의 AI 기반 채용 솔루션을 IT 기업 HR 담당자에게 홍보하고 싶어요",
  "친환경 포장재 브랜드의 B2B 런칭을 언론과 유통 파트너에게 알리고 싶어요",
  "시리즈 A 투자 유치 소식을 미디어와 잠재 고객에게 알리고 싶어요",
  "앱 신기능 업데이트를 기존 사용자와 SNS를 통해 바이럴하고 싶어요",
];

const STRATEGY_FIELDS = [
  {
    key: "newsValue" as const,
    icon: <Lightbulb size={15} className="text-amber-500" />,
    label: "뉴스 가치",
    color: "bg-amber-50 border-amber-200",
  },
  {
    key: "audienceQuestions" as const,
    icon: <Target size={15} className="text-blue-500" />,
    label: "독자 핵심 질문",
    color: "bg-blue-50 border-blue-200",
  },
  {
    key: "channelStrategy" as const,
    icon: <Map size={15} className="text-green-500" />,
    label: "채널 전략",
    color: "bg-green-50 border-green-200",
  },
  {
    key: "contentHook" as const,
    icon: <Zap size={15} className="text-purple-500" />,
    label: "콘텐츠 훅",
    color: "bg-purple-50 border-purple-200",
  },
];

export function Step0Strategy() {
  const mainPrompt = useGeneratorStore((s) => s.mainPrompt);
  const step0 = useGeneratorStore((s) => s.step0);
  const isAutofilling = useGeneratorStore((s) => s.isAutofilling);
  const setMainPrompt = useGeneratorStore((s) => s.setMainPrompt);
  const updateStep0 = useGeneratorStore((s) => s.updateStep0);
  const setStep = useGeneratorStore((s) => s.setStep);
  const setAutofilling = useGeneratorStore((s) => s.setAutofilling);

  const [error, setError] = useState<string | null>(null);

  const hasStrategyFilled =
    step0.newsValue || step0.audienceQuestions || step0.channelStrategy || step0.contentHook;

  const handleAutofill = async () => {
    if (!mainPrompt.trim()) {
      setError("홍보 내용을 먼저 입력해주세요.");
      return;
    }
    setError(null);
    setAutofilling(true);
    try {
      const res = await fetch("/api/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: "strategy", mainPrompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const r = data.result as {
        newsValue?: string;
        audienceQuestions?: string;
        channelStrategy?: string;
        contentHook?: string;
      };
      updateStep0({
        newsValue: r.newsValue ?? "",
        audienceQuestions: r.audienceQuestions ?? "",
        channelStrategy: r.channelStrategy ?? "",
        contentHook: r.contentHook ?? "",
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setAutofilling(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 메인 프롬프트 입력 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-accent-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <MessageSquarePlus size={14} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">어떤 홍보가 필요하신가요?</p>
            <p className="text-xs text-gray-500">간단히 설명하면 AI가 전략을 자동으로 수립합니다</p>
          </div>
        </div>

        <Textarea
          placeholder="예: 우리 스타트업의 AI 기반 채용 솔루션을 IT 기업 HR 담당자 대상으로 홍보하고 싶어요. 최근 채용 시장 침체 속에서 효율적인 채용을 돕는 솔루션입니다."
          value={mainPrompt}
          onChange={(e) => setMainPrompt(e.target.value)}
          rows={4}
          className="text-sm"
        />

        {/* 예시 버튼 */}
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setMainPrompt(ex)}
              className="text-xs px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:border-accent-400 hover:text-accent-700 hover:bg-accent-50 transition-all"
            >
              예시 {i + 1}
            </button>
          ))}
        </div>

        {error && (
          <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <Button
          onClick={handleAutofill}
          loading={isAutofilling}
          disabled={!mainPrompt.trim() || isAutofilling}
          className="w-full gap-2"
          size="lg"
        >
          <Sparkles size={16} />
          {isAutofilling ? "AI가 전략을 분석 중..." : "AI 전략 자동 수립"}
        </Button>
      </div>

      {/* 구분선 */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400 font-medium">자동 수립된 전략 (수동 수정 가능)</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* 전략 4개 필드 */}
      <div className="space-y-3">
        {STRATEGY_FIELDS.map((field) => (
          <div key={field.key} className={cn("rounded-xl border overflow-hidden", field.color)}>
            <div className="flex items-center justify-between px-3 py-2 border-b border-current/10">
              <div className="flex items-center gap-1.5">
                {field.icon}
                <span className="text-xs font-semibold text-gray-700">{field.label}</span>
              </div>
              {step0[field.key] && (
                <button
                  onClick={() => updateStep0({ [field.key]: "" })}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <RefreshCw size={11} />
                </button>
              )}
            </div>
            <div className="px-3 py-2">
              {step0[field.key] ? (
                <textarea
                  value={step0[field.key]}
                  onChange={(e) => updateStep0({ [field.key]: e.target.value })}
                  className="w-full text-xs text-gray-700 bg-transparent border-none outline-none resize-none leading-relaxed"
                  rows={3}
                />
              ) : (
                <p className="text-xs text-gray-400 italic py-1">
                  {isAutofilling ? "AI가 분석 중..." : "위에서 AI 자동 수립을 누르면 채워집니다"}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {!hasStrategyFilled && (
        <p className="text-xs text-center text-gray-400">
          전략 수립 없이 다음으로 넘어가도 됩니다
        </p>
      )}

      <div className="flex justify-end pt-1">
        <Button onClick={() => setStep(1)} className="gap-2">
          다음: 기본 정보
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
