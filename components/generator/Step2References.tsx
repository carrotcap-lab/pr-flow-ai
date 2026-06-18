"use client";

import { useState } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { SourceCategory } from "@/lib/types";
import { Link, Plus, Trash2, ChevronLeft, ChevronRight, Youtube, TrendingUp, BookOpen } from "lucide-react";

const CATEGORIES: { value: SourceCategory; label: string; color: string }[] = [
  { value: "owned", label: "자사", color: "bg-blue-100 text-blue-700" },
  { value: "public", label: "공개", color: "bg-green-100 text-green-700" },
  { value: "private", label: "비공개", color: "bg-gray-100 text-gray-600" },
];

export function Step2References() {
  const { step2, addSource, removeSource, updateStep2, setStep } = useGeneratorStore();
  const [newUrl, setNewUrl] = useState("");
  const [newCategory, setNewCategory] = useState<SourceCategory>("public");

  const handleAddSource = () => {
    if (!newUrl.trim()) return;
    const url = newUrl.startsWith("http") ? newUrl : `https://${newUrl}`;
    addSource({ url, category: newCategory });
    setNewUrl("");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
        <BookOpen size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-green-800">참고 자료 추가 (선택)</p>
          <p className="text-xs text-green-700 mt-0.5">URL 기반 근거를 추가하면 준비도 점수와 콘텐츠 품질이 높아집니다.</p>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
          <Link size={14} />
          URL 근거 자료
        </label>

        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="https://example.com/article"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddSource()}
            />
          </div>
          <div className="flex gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setNewCategory(cat.value)}
                className={cn(
                  "px-2.5 py-2 rounded-lg text-xs font-medium border transition-all",
                  newCategory === cat.value ? cat.color + " border-current" : "border-gray-200 text-gray-500 hover:border-gray-300"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <Button onClick={handleAddSource} disabled={!newUrl.trim()} size="sm" className="px-3">
            <Plus size={16} />
          </Button>
        </div>

        {step2.sources.length > 0 ? (
          <div className="space-y-2 mt-2">
            {step2.sources.map((source) => {
              const cat = CATEGORIES.find((c) => c.value === source.category);
              return (
                <div key={source.id} className="flex items-center gap-2 p-2.5 bg-white border border-gray-200 rounded-lg group">
                  <Link size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="text-sm text-gray-700 flex-1 truncate">{source.url}</span>
                  <Badge className={cn("text-xs flex-shrink-0", cat?.color)} variant="default">
                    {cat?.label}
                  </Badge>
                  <button
                    onClick={() => removeSource(source.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-gray-200 rounded-xl text-gray-400">
            <Link size={24} className="mb-2 opacity-50" />
            <p className="text-sm">URL을 추가해주세요</p>
            <p className="text-xs mt-1">최소 1개 이상 추가하면 준비도 점수가 올라갑니다</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <TrendingUp size={14} className="text-orange-500" />
            시장 맥락 URL
          </label>
          <Input
            placeholder="시장 트렌드나 업계 통계 관련 URL"
            value={step2.marketContextUrl}
            onChange={(e) => updateStep2({ marketContextUrl: e.target.value })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Youtube size={14} className="text-red-500" />
            유튜브 콘텐츠 URL
          </label>
          <Input
            placeholder="관련 유튜브 영상 URL"
            value={step2.youtubeUrl}
            onChange={(e) => updateStep2({ youtubeUrl: e.target.value })}
          />
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={() => setStep(1)} className="gap-2">
          <ChevronLeft size={16} />
          이전: 기본 정보
        </Button>
        <Button onClick={() => setStep(3)} className="gap-2">
          다음: 생성 설정
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
