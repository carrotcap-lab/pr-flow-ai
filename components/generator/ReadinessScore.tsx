"use client";

import { useGeneratorStore } from "@/store/generatorStore";
import { calculateReadiness, getInputCompleteness, cn } from "@/lib/utils";
import {
  CheckCircle,
  AlertCircle,
  Info,
  TrendingUp,
  FileText,
  Link,
  Circle,
} from "lucide-react";

const LEVEL_CONFIG = {
  insufficient: {
    label: "부족",
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    barColor: "bg-red-400",
    maxScore: 24,
  },
  basic: {
    label: "기본",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    barColor: "bg-amber-400",
    maxScore: 49,
  },
  good: {
    label: "양호",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    barColor: "bg-blue-500",
    maxScore: 79,
  },
  excellent: {
    label: "우수",
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
    barColor: "bg-green-500",
    maxScore: 100,
  },
};

export function ReadinessScore() {
  // 개별 selector로 각 state 구독 → 변경 시 정확하게 리렌더링
  const step1 = useGeneratorStore((s) => s.step1);
  const step2 = useGeneratorStore((s) => s.step2);
  const step3 = useGeneratorStore((s) => s.step3);
  const generatedContent = useGeneratorStore((s) => s.generatedContent);
  const isGenerating = useGeneratorStore((s) => s.isGenerating);

  const readiness = calculateReadiness(step1, step2);
  const completeness = getInputCompleteness(step1, step2, step3);
  const levelCfg = LEVEL_CONFIG[readiness.level];

  const filledCount = completeness.filled;
  const barSteps = 5;
  // 8개 항목을 5칸 바에 매핑
  const filledBars = Math.round((filledCount / completeness.total) * barSteps);

  return (
    <div className="flex flex-col gap-4">
      {/* 자료 기반 준비도 */}
      <div className={cn("p-4 rounded-xl border", levelCfg.bg, levelCfg.border)}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-700">자료 기반 준비도</span>
          <span className={cn("text-lg font-bold tabular-nums", levelCfg.color)}>
            {readiness.total}점 · {levelCfg.label}
          </span>
        </div>

        <div className="w-full bg-white/70 rounded-full h-2.5 mb-3 overflow-hidden">
          <div
            className={cn(
              "h-2.5 rounded-full transition-all duration-500 ease-out",
              levelCfg.barColor
            )}
            style={{ width: `${Math.min(readiness.total, 100)}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <ScoreCell
            icon={<FileText size={11} />}
            label="확인된 사실"
            score={readiness.breakdown.confirmedFacts}
            max={50}
            color={readiness.breakdown.confirmedFacts > 0 ? "text-emerald-600" : "text-gray-400"}
          />
          <ScoreCell
            icon={<Link size={11} />}
            label="URL 근거"
            score={readiness.breakdown.urlSources}
            max={30}
            color={readiness.breakdown.urlSources > 0 ? "text-blue-600" : "text-gray-400"}
          />
          <ScoreCell
            icon={<TrendingUp size={11} />}
            label="미디어 자료"
            score={readiness.breakdown.mediaAssets}
            max={20}
            color={readiness.breakdown.mediaAssets > 0 ? "text-purple-600" : "text-gray-400"}
          />
        </div>
      </div>

      {/* 입력 완성도 */}
      <div className="p-4 bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-gray-700">입력 완성도</span>
          <span className="text-sm font-bold tabular-nums text-gray-900">
            {filledCount}
            <span className="text-gray-400 font-normal">/{completeness.total}</span>
          </span>
        </div>

        <div className="flex gap-1 mb-3">
          {Array.from({ length: barSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex-1 h-2 rounded-full transition-all duration-300",
                i < filledBars ? "bg-accent-500" : "bg-gray-100"
              )}
            />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
          {completeness.items.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              {item.done ? (
                <CheckCircle size={12} className="text-green-500 flex-shrink-0" />
              ) : (
                <Circle size={12} className="text-gray-300 flex-shrink-0" />
              )}
              <span
                className={cn(
                  "text-xs truncate",
                  item.done ? "text-gray-700" : "text-gray-400"
                )}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 개선 포인트 */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          개선 포인트
        </p>

        {readiness.breakdown.confirmedFacts < 30 && (
          <div className="flex items-start gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">
              핵심 사실을 50자 이상 구체적으로 작성하면 준비도가 크게 올라갑니다.
            </p>
          </div>
        )}

        {readiness.breakdown.urlSources < 20 && (
          <div className="flex items-start gap-2 p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
            <Info size={13} className="text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700">
              STEP 2에서 URL 근거를 추가하면 AI가 더 신뢰도 높은 콘텐츠를 생성합니다.
            </p>
          </div>
        )}

        {readiness.breakdown.mediaAssets === 0 && (
          <div className="flex items-start gap-2 p-2.5 bg-purple-50 border border-purple-200 rounded-lg">
            <Info size={13} className="text-purple-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-purple-700">
              유튜브 URL을 추가하면 미디어 자료 점수 20점이 추가됩니다.
            </p>
          </div>
        )}

        {readiness.level === "excellent" && (
          <div className="flex items-start gap-2 p-2.5 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle size={13} className="text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-green-700">
              준비도가 우수합니다. 고품질 콘텐츠 생성에 최적화되어 있습니다.
            </p>
          </div>
        )}
      </div>

      {/* 생성 상태 */}
      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-xs text-gray-500 leading-relaxed">
          <span className="font-semibold text-gray-700">생성 결과: </span>
          {generatedContent
            ? "✅ 생성 완료"
            : isGenerating
            ? "⏳ 생성 중..."
            : "대기 중 — STEP 3에서 생성을 시작하세요"}
        </p>
      </div>
    </div>
  );
}

function ScoreCell({
  icon,
  label,
  score,
  max,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  score: number;
  max: number;
  color: string;
}) {
  return (
    <div className="text-center bg-white/60 rounded-lg p-2">
      <div className="flex items-center justify-center gap-1 text-gray-500 mb-1 text-xs">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className={cn("font-bold tabular-nums text-sm", color)}>
        {score}
        <span className="text-gray-300 font-normal text-xs">/{max}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-1 mt-1.5 overflow-hidden">
        <div
          className={cn(
            "h-1 rounded-full transition-all duration-500",
            score > 0
              ? color.replace("text-", "bg-").replace("-600", "-400").replace("-500", "-400")
              : "bg-transparent"
          )}
          style={{ width: `${(score / max) * 100}%` }}
        />
      </div>
    </div>
  );
}
