"use client";

import { useEffect } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { loadPersona } from "@/store/generatorStore";
import { StepIndicator } from "@/components/generator/StepIndicator";
import { Step0Strategy } from "@/components/generator/Step0Strategy";
import { Step1BasicInfo } from "@/components/generator/Step1BasicInfo";
import { Step2References } from "@/components/generator/Step2References";
import { Step3Settings } from "@/components/generator/Step3Settings";
import { ReadinessScore } from "@/components/generator/ReadinessScore";
import { OutputWorkspace } from "@/components/output/OutputWorkspace";
import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";

export default function GeneratorPage() {
  const currentStep = useGeneratorStore((s) => s.currentStep);
  const applyPersona = useGeneratorStore((s) => s.applyPersona);
  const setStep = useGeneratorStore((s) => s.setStep);
  const setGenerating = useGeneratorStore((s) => s.setGenerating);
  const setGeneratedContent = useGeneratorStore((s) => s.setGeneratedContent);
  const setError = useGeneratorStore((s) => s.setError);
  const step0 = useGeneratorStore((s) => s.step0);
  const step1 = useGeneratorStore((s) => s.step1);
  const step2 = useGeneratorStore((s) => s.step2);
  const step3 = useGeneratorStore((s) => s.step3);

  // 저장된 퍼소나 자동 적용
  useEffect(() => {
    const persona = loadPersona();
    if (persona) applyPersona(persona);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step0, step1, step2, step3 }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "생성에 실패했습니다");
      }

      setGeneratedContent(data.content);
    } catch (err) {
      const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다";
      setError(message);
      alert(`오류: ${message}`);
    } finally {
      setGenerating(false);
    }
  };

  const StepComponent =
    currentStep === 0 ? Step0Strategy :
    currentStep === 1 ? Step1BasicInfo :
    currentStep === 2 ? Step2References :
    null;

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-4 sticky top-0 z-10 shadow-sm">
        <Link href="/" className="flex items-center gap-1.5 text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={16} />
          <span className="text-sm">홈</span>
        </Link>
        <div className="flex-1 text-center">
          <div className="flex items-center justify-center gap-2">
            <Zap size={16} className="text-accent-600" />
            <span className="text-sm font-bold text-gray-900">PR Flow AI</span>
            <span className="text-xs text-gray-400">— AI 기반 PR 콘텐츠 생성</span>
          </div>
        </div>
        <div className="w-16" />
      </header>

      <main className="flex-1 grid grid-cols-[1fr_280px_1fr] gap-0 overflow-hidden" style={{ height: "calc(100vh - 56px)" }}>
        <div className="overflow-y-auto border-r border-gray-200 bg-white">
          <div className="p-6">
            <div className="max-w-lg mx-auto">
              <StepIndicator currentStep={currentStep} onStepClick={setStep} />
              <div className="animate-fade-in">
                {StepComponent && <StepComponent />}
                {currentStep === 3 && <Step3Settings onGenerate={handleGenerate} />}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto border-r border-gray-200 bg-cream-50">
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              준비도 분석
            </h3>
            <ReadinessScore />
          </div>
        </div>

        <div className="overflow-y-auto bg-white">
          <div className="p-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Output Workspace
            </h3>
            <OutputWorkspace />
          </div>
        </div>
      </main>
    </div>
  );
}
