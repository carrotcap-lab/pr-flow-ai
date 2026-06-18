"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

const STEPS = [
  { id: 0, label: "STEP 0", description: "전략 수립" },
  { id: 1, label: "STEP 1", description: "기본 정보" },
  { id: 2, label: "STEP 2", description: "참고 자료" },
  { id: 3, label: "STEP 3", description: "생성 설정" },
];

interface StepIndicatorProps {
  currentStep: number;
  onStepClick: (step: number) => void;
}

export function StepIndicator({ currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-1 mb-6">
      {STEPS.map((step, idx) => {
        const isCompleted = currentStep > step.id;
        const isActive = currentStep === step.id;

        return (
          <div key={step.id} className="flex items-center gap-1 flex-1">
            <button
              onClick={() => onStepClick(step.id)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 flex-1",
                isActive
                  ? "bg-accent-600 text-white shadow-sm"
                  : isCompleted
                  ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200"
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200"
              )}
            >
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                isActive ? "bg-white/20" : isCompleted ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
              )}>
                {isCompleted ? <Check size={12} /> : step.id}
              </div>
              <div className="text-left min-w-0">
                <div className="text-xs font-semibold">{step.label}</div>
                <div className="text-xs opacity-80 truncate">{step.description}</div>
              </div>
            </button>
            {idx < STEPS.length - 1 && (
              <div className={cn("w-4 h-0.5 flex-shrink-0", currentStep > step.id ? "bg-green-300" : "bg-gray-200")} />
            )}
          </div>
        );
      })}
    </div>
  );
}
