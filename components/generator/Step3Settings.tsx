"use client";

import { useState, useEffect } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { savePersona, loadPersona, deletePersona } from "@/store/generatorStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { OutputType, ToneStyle } from "@/lib/types";
import {
  ChevronLeft, Sparkles, Newspaper, Mail, Hash, BookOpen, Youtube, Image, ShieldCheck, Wand2,
  Save, CheckCircle, Trash2,
} from "lucide-react";

const OUTPUT_TYPES: { value: OutputType; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: "full_package", label: "전체 패키지", icon: <Sparkles size={16} />, desc: "모든 콘텐츠 일괄 생성" },
  { value: "press_release", label: "공식 발표문", icon: <Newspaper size={16} />, desc: "언론 배포용 보도자료" },
  { value: "newsletter", label: "뉴스레터", icon: <Mail size={16} />, desc: "이메일 뉴스레터" },
  { value: "sns", label: "SNS 콘텐츠", icon: <Hash size={16} />, desc: "인스타/페북/스레드/카카오" },
  { value: "brunch", label: "브런치", icon: <BookOpen size={16} />, desc: "에디토리얼 에세이" },
  { value: "youtube", label: "유튜브", icon: <Youtube size={16} />, desc: "영상 메타데이터" },
  { value: "image_guide", label: "이미지 가이드", icon: <Image size={16} />, desc: "비주얼 활용 방안" },
  { value: "qc_report", label: "QC 검증", icon: <ShieldCheck size={16} />, desc: "사실 확인 및 리스크" },
];

const TONES: { value: ToneStyle; label: string; desc: string }[] = [
  { value: "professional", label: "전문적", desc: "신뢰감 있고 권위있는" },
  { value: "friendly", label: "친근한", desc: "따뜻하고 접근하기 쉬운" },
  { value: "authoritative", label: "권위있는", desc: "확신에 차고 리더십있는" },
  { value: "inspiring", label: "영감주는", desc: "동기부여하고 감동적인" },
  { value: "casual", label: "캐주얼", desc: "대화체로 편안한" },
  { value: "technical", label: "기술적", desc: "정밀하고 전문 용어 사용" },
];

export function Step3Settings({ onGenerate }: { onGenerate: () => void }) {
  const step3 = useGeneratorStore((s) => s.step3);
  const step1 = useGeneratorStore((s) => s.step1);
  const isGenerating = useGeneratorStore((s) => s.isGenerating);
  const updateStep3 = useGeneratorStore((s) => s.updateStep3);
  const setStep = useGeneratorStore((s) => s.setStep);
  const applyPersona = useGeneratorStore((s) => s.applyPersona);

  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const [savedPersonaInfo, setSavedPersonaInfo] = useState<{ savedAt: string; companyName: string } | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // 로드 시 저장된 퍼소나 확인
  useEffect(() => {
    const persona = loadPersona();
    if (persona) {
      setSavedPersonaInfo({ savedAt: persona.savedAt, companyName: persona.companyName });
    }
  }, []);

  const toggleOutputType = (type: OutputType) => {
    if (type === "full_package") {
      updateStep3({ outputTypes: ["full_package"] });
      return;
    }
    const withoutFull = step3.outputTypes.filter((t) => t !== "full_package");
    const exists = withoutFull.includes(type);
    if (exists) {
      const next = withoutFull.filter((t) => t !== type);
      updateStep3({ outputTypes: next.length > 0 ? next : ["full_package"] });
    } else {
      updateStep3({ outputTypes: [...withoutFull, type] });
    }
  };

  const handleSavePersonaToggle = (checked: boolean) => {
    setSaveAsDefault(checked);
    if (checked) {
      const persona = {
        companyName: step1.companyName || "",
        outputTypes: step3.outputTypes,
        toneStyle: step3.toneStyle,
        length: step3.length,
        includeQC: step3.includeQC,
        savedAt: new Date().toISOString(),
      };
      savePersona(persona);
      setSavedPersonaInfo({ savedAt: persona.savedAt, companyName: persona.companyName });
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 3000);
    } else {
      deletePersona();
      setSavedPersonaInfo(null);
    }
  };

  const handleApplyPersona = () => {
    const persona = loadPersona();
    if (persona) {
      applyPersona(persona);
      setSavedPersonaInfo({ savedAt: persona.savedAt, companyName: persona.companyName });
    }
  };

  const handleDeletePersona = () => {
    deletePersona();
    setSavedPersonaInfo(null);
    setSaveAsDefault(false);
  };

  const isReady = step1.companyName && step1.topic;

  const formatSavedAt = (iso: string) => {
    try {
      const d = new Date(iso);
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 p-4 bg-purple-50 border border-purple-200 rounded-xl">
        <Wand2 size={20} className="text-purple-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-purple-800">생성 설정</p>
          <p className="text-xs text-purple-700 mt-0.5">생성할 콘텐츠 유형과 어조를 선택하세요.</p>
        </div>
      </div>

      {/* 저장된 퍼소나 배너 */}
      {savedPersonaInfo && !justSaved && (
        <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
          <div className="flex items-center gap-2">
            <CheckCircle size={15} className="text-green-600 flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-green-800">저장된 퍼소나</p>
              <p className="text-xs text-green-600">
                {savedPersonaInfo.companyName || "브랜드 미입력"} · {formatSavedAt(savedPersonaInfo.savedAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleApplyPersona}
              className="text-xs px-2.5 py-1 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors"
            >
              적용
            </button>
            <button onClick={handleDeletePersona} className="text-green-500 hover:text-red-500 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}

      {justSaved && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
          <CheckCircle size={15} className="text-green-600" />
          <p className="text-xs text-green-800 font-medium">퍼소나가 기본값으로 저장되었습니다!</p>
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">출력 형식</label>
        <div className="grid grid-cols-2 gap-2">
          {OUTPUT_TYPES.map((type) => {
            const isSelected = step3.outputTypes.includes(type.value);
            return (
              <button
                key={type.value}
                onClick={() => toggleOutputType(type.value)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                  isSelected
                    ? "bg-accent-600 text-white border-accent-600 shadow-sm"
                    : "bg-white text-gray-600 border-gray-200 hover:border-accent-300 hover:bg-accent-50"
                )}
              >
                <span className={cn("flex-shrink-0", isSelected ? "text-white" : "text-accent-500")}>
                  {type.icon}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{type.label}</div>
                  <div className="text-xs opacity-75">{type.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">톤 & 매너</label>
        <div className="grid grid-cols-3 gap-2">
          {TONES.map((tone) => (
            <button
              key={tone.value}
              onClick={() => updateStep3({ toneStyle: tone.value })}
              className={cn(
                "p-2.5 rounded-lg border text-sm text-left transition-all",
                step3.toneStyle === tone.value
                  ? "bg-gray-900 text-white border-gray-900"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              )}
            >
              <div className="font-medium">{tone.label}</div>
              <div className="text-xs opacity-70">{tone.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">결과 분량</label>
        <div className="flex gap-2">
          {(["concise", "standard", "detailed"] as const).map((len) => {
            const labels = { concise: "간결", standard: "표준", detailed: "상세" };
            const descs = { concise: "핵심만", standard: "균형적", detailed: "풍부하게" };
            return (
              <button
                key={len}
                onClick={() => updateStep3({ length: len })}
                className={cn(
                  "flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all",
                  step3.length === len
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
                )}
              >
                <div>{labels[len]}</div>
                <div className="text-xs opacity-70">{descs[len]}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
        <input
          type="checkbox"
          id="includeQC"
          checked={step3.includeQC}
          onChange={(e) => updateStep3({ includeQC: e.target.checked })}
          className="w-4 h-4 rounded accent-accent-600"
        />
        <label htmlFor="includeQC" className="text-sm text-gray-700 cursor-pointer">
          <span className="font-medium">QC 검증 보고서 포함</span>
          <span className="text-gray-500 ml-1">— 사실 확인, 리스크 분석, 법적 검토</span>
        </label>
      </div>

      {/* 퍼소나 저장 체크박스 */}
      <div className="flex items-start gap-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
        <input
          type="checkbox"
          id="saveAsDefault"
          checked={saveAsDefault}
          onChange={(e) => handleSavePersonaToggle(e.target.checked)}
          className="w-4 h-4 rounded accent-amber-600 mt-0.5"
        />
        <div>
          <label htmlFor="saveAsDefault" className="text-sm text-amber-800 cursor-pointer font-medium flex items-center gap-1.5">
            <Save size={13} className="text-amber-600" />
            이 설정을 기본으로 저장 (퍼소나)
          </label>
          <p className="text-xs text-amber-700 mt-0.5">
            체크하면 현재 출력 형식, 톤, 분량 설정이 내 퍼소나로 저장되어 다음에도 자동으로 적용됩니다.
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={() => setStep(2)} className="gap-2">
          <ChevronLeft size={16} />
          이전: 참고 자료
        </Button>
        <Button onClick={onGenerate} disabled={!isReady || isGenerating} loading={isGenerating} size="lg" className="gap-2 px-8">
          <Sparkles size={18} />
          {isGenerating ? "생성 중..." : "콘텐츠 생성"}
        </Button>
      </div>

      {!isReady && (
        <p className="text-xs text-center text-amber-600">
          * STEP 1에서 회사명과 주제를 입력해야 생성할 수 있습니다.
        </p>
      )}
    </div>
  );
}
