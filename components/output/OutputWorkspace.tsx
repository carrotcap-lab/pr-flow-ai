"use client";

import { useState } from "react";
import { useGeneratorStore } from "@/store/generatorStore";
import { useAuthStore, getToken } from "@/store/authStore";
import { ContentCard } from "./ContentCard";
import { cn } from "@/lib/utils";
import {
  Newspaper, Mail, Hash, BookOpen, Youtube, Image, ShieldCheck,
  RotateCcw, Sparkles, CheckCircle, AlertTriangle, XCircle, Copy, Check,
  FileText, FileDown, Save, LogIn, X as XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { GeneratedContent, PressReleaseContent } from "@/lib/types";
import ReactMarkdown from "react-markdown";

const TABS = [
  { key: "press_release" as const, label: "보도자료", icon: <Newspaper size={14} /> },
  { key: "newsletter" as const, label: "뉴스레터", icon: <Mail size={14} /> },
  { key: "sns" as const, label: "SNS", icon: <Hash size={14} /> },
  { key: "brunch" as const, label: "브런치", icon: <BookOpen size={14} /> },
  { key: "youtube" as const, label: "유튜브", icon: <Youtube size={14} /> },
  { key: "image_guide" as const, label: "이미지", icon: <Image size={14} /> },
  { key: "qc_report" as const, label: "QC 검증", icon: <ShieldCheck size={14} /> },
];

type TabKey = (typeof TABS)[number]["key"];

// ── 보도자료 MD 생성 ──────────────────────────────────────────
function buildPressReleaseMarkdown(d: PressReleaseContent): string {
  const lines: string[] = [
    `# ${d.headline}`,
    `## ${d.subheadline}`,
    ``,
    `**${d.dateline}**`,
    ``,
    `---`,
    ``,
    d.leadParagraph,
    ``,
  ];
  d.bodyParagraphs.forEach((p) => lines.push(p, ``));
  lines.push(
    `> "${d.quote}"`,
    `>`,
    `> — ${d.quoteAttribution}`,
    ``,
    `---`,
    ``,
    `**회사 소개**`,
    ``,
    d.boilerplate,
    ``,
    `**언론 문의**`,
    ``,
    d.contactInfo,
  );
  if (d.imageCaption) lines.push(``, `*이미지 캡션: ${d.imageCaption}*`);
  return lines.join("\n");
}

// ── 보도자료 PDF용 HTML 생성 ──────────────────────────────────
function buildPressReleaseHtml(d: PressReleaseContent): string {
  const bodyHtml = d.bodyParagraphs.map((p) => `<p>${p}</p>`).join("");
  const captionHtml = d.imageCaption
    ? `<p class="caption">이미지 캡션: ${d.imageCaption}</p>`
    : "";
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8"/>
<title>${d.headline}</title>
<style>
  *{box-sizing:border-box}
  body{font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif;max-width:780px;margin:0 auto;padding:48px 40px;color:#1a1a1a;line-height:1.85;font-size:14px}
  h1{font-size:26px;font-weight:900;margin:0 0 8px;line-height:1.35;letter-spacing:-0.3px}
  h2{font-size:15px;color:#555;font-weight:500;margin:0 0 16px}
  .dateline{font-size:12px;color:#888;border-bottom:1px solid #e5e7eb;padding-bottom:12px;margin-bottom:20px}
  .lead{font-size:15px;font-weight:600;color:#111;margin-bottom:20px;line-height:1.9}
  p{margin:0 0 16px;font-size:14px;color:#333}
  blockquote{border-left:4px solid #111;margin:24px 0;padding:12px 16px;background:#f9f9f9}
  blockquote p{font-style:italic;font-size:14px;margin:0 0 6px;color:#222}
  blockquote footer{font-size:12px;color:#555}
  .footer{border-top:1px solid #e5e7eb;margin-top:28px;padding-top:20px}
  .footer-label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#888;margin:0 0 4px}
  .footer p{font-size:13px;color:#444;margin:0 0 12px}
  .caption{font-size:12px;color:#777;font-style:italic}
  @media print{body{padding:24px}@page{margin:1.2cm}}
</style>
</head>
<body>
  <h1>${d.headline}</h1>
  <h2>${d.subheadline}</h2>
  <div class="dateline">${d.dateline}</div>
  <p class="lead">${d.leadParagraph}</p>
  ${bodyHtml}
  <blockquote>
    <p>"${d.quote}"</p>
    <footer>— ${d.quoteAttribution}</footer>
  </blockquote>
  <div class="footer">
    <p class="footer-label">회사 소개</p>
    <p>${d.boilerplate}</p>
    <p class="footer-label">언론 문의</p>
    <p>${d.contactInfo}</p>
    ${captionHtml}
  </div>
</body>
</html>`;
}

// ── 보도자료 기사형 뷰 ────────────────────────────────────────
function PressReleaseView({ data }: { data: GeneratedContent["pressRelease"] }) {
  if (!data) return null;
  const [copied, setCopied] = useState(false);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(buildPressReleaseMarkdown(data));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMD = () => {
    const blob = new Blob([buildPressReleaseMarkdown(data)], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `press-release-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    const html = buildPressReleaseHtml(data);
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.addEventListener("load", () => {
      setTimeout(() => {
        win.focus();
        win.print();
      }, 300);
    });
  };

  return (
    <div className="space-y-3">
      {/* 다운로드 버튼 */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">보도자료 미리보기</span>
        <div className="flex gap-1.5">
          <button
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-gray-400 hover:bg-gray-50 transition-all"
          >
            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
            {copied ? "복사됨" : "전체 복사"}
          </button>
          <button
            onClick={handleDownloadMD}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-accent-400 hover:text-accent-700 hover:bg-accent-50 transition-all"
          >
            <FileText size={12} />
            MD
          </button>
          <button
            onClick={handleDownloadPDF}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-600 hover:bg-red-50 transition-all"
          >
            <FileDown size={12} />
            PDF
          </button>
        </div>
      </div>

      {/* 기사형 레이아웃 */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-7 py-6">
          {/* 헤드라인 */}
          <h1 className="text-[22px] font-black text-gray-950 leading-tight mb-2 tracking-tight">
            {data.headline}
          </h1>
          {/* 부제목 */}
          <p className="text-sm text-gray-500 font-medium mb-4 leading-snug">
            {data.subheadline}
          </p>
          {/* 데이트라인 */}
          <div className="flex items-center gap-2 text-xs text-gray-400 border-b border-gray-100 pb-4 mb-5">
            <span>{data.dateline}</span>
          </div>

          {/* 리드 단락 */}
          <p className="text-sm font-semibold text-gray-800 leading-relaxed mb-5 border-l-2 border-gray-900 pl-3">
            {data.leadParagraph}
          </p>

          {/* 본문 */}
          <div className="space-y-4">
            {data.bodyParagraphs.map((p, i) => (
              <p key={i} className="text-[13.5px] text-gray-700 leading-relaxed">
                {p}
              </p>
            ))}
          </div>

          {/* 인용문 */}
          <blockquote className="my-6 pl-4 border-l-4 border-gray-900 bg-gray-50 py-3 pr-3 rounded-r-lg">
            <p className="text-sm italic text-gray-700 mb-1.5">"{data.quote}"</p>
            <footer className="text-xs text-gray-500">— {data.quoteAttribution}</footer>
          </blockquote>

          {/* 회사 소개 / 언론 문의 */}
          <div className="border-t border-gray-100 mt-5 pt-5 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                회사 소개
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">{data.boilerplate}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                언론 문의
              </p>
              <p className="text-xs text-gray-600">{data.contactInfo}</p>
            </div>
            {data.imageCaption && (
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  이미지 캡션
                </p>
                <p className="text-xs text-gray-500 italic">{data.imageCaption}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MarkdownBlock({ label, content }: { label: string; content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white group overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-gray-50">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs transition-all opacity-0 group-hover:opacity-100 text-gray-500 hover:text-gray-700 hover:bg-white"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "복사됨" : "복사"}
        </button>
      </div>
      <div className="px-5 py-4 prose prose-sm prose-gray max-w-none
        prose-headings:font-bold prose-headings:text-gray-900
        prose-h1:text-xl prose-h1:mb-3
        prose-h2:text-lg prose-h2:mb-2 prose-h2:mt-4
        prose-h3:text-base prose-h3:mb-1.5 prose-h3:mt-3
        prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-2
        prose-strong:text-gray-900 prose-strong:font-semibold
        prose-em:text-gray-600
        prose-ul:my-2 prose-ul:pl-5
        prose-ol:my-2 prose-ol:pl-5
        prose-li:text-gray-700 prose-li:mb-1
        prose-blockquote:border-l-4 prose-blockquote:border-accent-400 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-gray-600
        prose-code:text-accent-700 prose-code:bg-accent-50 prose-code:px-1 prose-code:rounded
        prose-hr:border-gray-200
        prose-a:text-accent-600 prose-a:underline">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}

function NewsletterView({ data }: { data: GeneratedContent["newsletter"] }) {
  if (!data) return null;

  const fullText = [
    `**제목:** ${data.subject}`,
    `**프리헤더:** ${data.preheader}`,
    "",
    data.greeting,
    "",
    data.mainContent,
    "",
    `> **${data.ctaText}**`,
    "",
    data.closing,
  ].join("\n");

  return (
    <div className="space-y-4">
      <ContentCard label="이메일 제목" content={data.subject} variant="highlight" />
      <ContentCard label="프리헤더" content={data.preheader} />

      <div className="rounded-xl border-2 border-accent-200 bg-white overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 px-5 py-3 bg-accent-600 text-white">
          <Mail size={15} />
          <span className="text-sm font-semibold">뉴스레터 미리보기</span>
          <span className="text-xs text-accent-200 ml-1">— 마크다운 렌더링</span>
        </div>

        <div className="px-6 py-5 bg-gray-50 border-b border-accent-100">
          <div className="text-xs text-gray-500 mb-0.5">받는 사람: 구독자</div>
          <div className="font-semibold text-gray-900 text-sm">제목: {data.subject}</div>
          <div className="text-xs text-gray-500 mt-0.5">미리보기: {data.preheader}</div>
        </div>

        <div className="px-6 py-5 prose prose-sm prose-gray max-w-none
          prose-headings:font-bold prose-headings:text-gray-900
          prose-h1:text-2xl prose-h1:mb-4 prose-h1:leading-tight
          prose-h2:text-xl prose-h2:mb-3 prose-h2:mt-6 prose-h2:pb-1 prose-h2:border-b prose-h2:border-gray-200
          prose-h3:text-base prose-h3:mb-2 prose-h3:mt-4
          prose-p:text-gray-700 prose-p:leading-relaxed prose-p:mb-3
          prose-strong:text-gray-900 prose-strong:font-semibold
          prose-em:text-gray-600 prose-em:italic
          prose-ul:my-3 prose-ul:pl-5 prose-ul:list-disc
          prose-ol:my-3 prose-ol:pl-5 prose-ol:list-decimal
          prose-li:text-gray-700 prose-li:mb-1.5
          prose-blockquote:border-l-4 prose-blockquote:border-accent-400 prose-blockquote:pl-4 prose-blockquote:py-1 prose-blockquote:my-4 prose-blockquote:italic prose-blockquote:text-gray-600 prose-blockquote:bg-accent-50 prose-blockquote:rounded-r-lg
          prose-hr:border-gray-200 prose-hr:my-5
          prose-a:text-accent-600 prose-a:underline prose-a:font-medium">
          <ReactMarkdown>{data.greeting}</ReactMarkdown>
          <hr className="my-4 border-gray-100" />
          <ReactMarkdown>{data.mainContent}</ReactMarkdown>
          <div className="my-5 flex justify-center">
            <span className="inline-block px-6 py-3 bg-accent-600 text-white font-semibold rounded-xl text-sm shadow-sm">
              {data.ctaText}
            </span>
          </div>
          <hr className="my-4 border-gray-100" />
          <ReactMarkdown>{data.closing}</ReactMarkdown>
        </div>
      </div>

      <MarkdownBlock label="전체 텍스트 (복사용)" content={fullText} />
    </div>
  );
}

function SnsView({ data }: { data: GeneratedContent["sns"] }) {
  if (!data) return null;
  return (
    <div className="space-y-4">
      <ContentCard label="인스타그램" content={data.instagram} />
      <ContentCard label="페이스북" content={data.facebook} />
      <ContentCard label="스레드" content={data.threads} />
      <ContentCard label="카카오" content={data.kakao} />
      <ContentCard label="해시태그" content={data.hashtags.map((h) => `#${h}`).join(" ")} variant="highlight" />
    </div>
  );
}

function BrunchView({ data }: { data: GeneratedContent["brunch"] }) {
  if (!data) return null;
  return (
    <div className="space-y-4">
      <ContentCard label="제목" content={data.title} variant="highlight" />
      <ContentCard label="부제목" content={data.subtitle} />
      <ContentCard label="본문" content={data.content} />
      <ContentCard label="태그" content={data.tags.join(", ")} />
    </div>
  );
}

function YoutubeView({ data }: { data: GeneratedContent["youtube"] }) {
  if (!data) return null;
  return (
    <div className="space-y-4">
      <ContentCard label="유튜브 제목" content={data.title} variant="highlight" />
      <ContentCard label="영상 설명" content={data.description} />
      <ContentCard label="태그" content={data.tags.join(", ")} />
      {data.chapters && data.chapters.length > 0 && <ContentCard label="챕터" content={data.chapters.join("\n")} />}
    </div>
  );
}

function ImageGuideView({ data }: { data: GeneratedContent["imageGuide"] }) {
  if (!data) return null;
  return (
    <div className="space-y-4">
      <ContentCard label="대표 이미지 컨셉" content={data.mainImageConcept} variant="highlight" />
      <ContentCard label="썸네일 가이드" content={data.thumbnailGuide} />
      {data.infographicIdeas.map((idea, i) => <ContentCard key={i} label={`인포그래픽 아이디어 ${i + 1}`} content={idea} />)}
      <ContentCard label="SNS 이미지 스펙" content={data.socialImageSpecs} />
    </div>
  );
}

function QCView({ data }: { data: GeneratedContent["qcReport"] }) {
  if (!data) return null;

  const statusConfig = {
    verified: { icon: <CheckCircle size={14} />, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
    unverified: { icon: <XCircle size={14} />, color: "text-red-600", bg: "bg-red-50", border: "border-red-200" },
    needs_review: { icon: <AlertTriangle size={14} />, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <div className="text-3xl font-bold text-gray-900">{data.overallScore}</div>
        <div>
          <div className="text-sm font-semibold text-gray-700">종합 품질 점수</div>
          <div className="text-xs text-gray-500">/100점</div>
        </div>
        <div className="flex-1 ml-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="h-2 rounded-full bg-gradient-to-r from-green-400 to-green-600" style={{ width: `${data.overallScore}%` }} />
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">사실 확인</h4>
        <div className="space-y-2">
          {data.factChecklist.map((item, i) => {
            const cfg = statusConfig[item.status];
            return (
              <div key={i} className={cn("flex items-start gap-2 p-2.5 rounded-lg border", cfg.bg, cfg.border)}>
                <span className={cn("flex-shrink-0 mt-0.5", cfg.color)}>{cfg.icon}</span>
                <div>
                  <p className="text-sm text-gray-800">{item.claim}</p>
                  {item.notes && <p className="text-xs text-gray-500 mt-0.5">{item.notes}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">리스크 분석</h4>
        <div className="space-y-1.5">
          {data.riskAnalysis.map((risk, i) => (
            <div key={i} className="flex items-start gap-2 p-2.5 bg-orange-50 border border-orange-200 rounded-lg">
              <AlertTriangle size={14} className="text-orange-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-orange-800">{risk}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">법적 고려사항</h4>
        <div className="space-y-1.5">
          {data.legalConsiderations.map((item, i) => (
            <div key={i} className="flex items-start gap-2 p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
              <ShieldCheck size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-blue-800">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">개선 권고사항</h4>
        <div className="space-y-1.5">
          {data.recommendations.map((rec, i) => <ContentCard key={i} content={`${i + 1}. ${rec}`} />)}
        </div>
      </div>
    </div>
  );
}

function SaveModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const generatedContent = useGeneratorStore((s) => s.generatedContent);
  const step1 = useGeneratorStore((s) => s.step1);
  const step3 = useGeneratorStore((s) => s.step3);
  const [title, setTitle] = useState(
    step1.topic ? `${step1.companyName ? step1.companyName + " — " : ""}${step1.topic}` : "새 PR 콘텐츠"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const token = getToken();
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/contents", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title,
          companyName: step1.companyName,
          topic: step1.topic,
          outputTypes: step3.outputTypes,
          content: generatedContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900">콘텐츠 저장</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><XIcon size={18} /></button>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">저장 제목</label>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
        </div>
        {error && <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
        <button
          onClick={handleSave}
          disabled={saving || !title.trim()}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={14} />}
          마이페이지에 저장
        </button>
      </div>
    </div>
  );
}

export function OutputWorkspace() {
  const generatedContent = useGeneratorStore((s) => s.generatedContent);
  const isGenerating = useGeneratorStore((s) => s.isGenerating);
  const reset = useGeneratorStore((s) => s.reset);
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<TabKey>("press_release");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaved = () => { setSavedNotice(true); setTimeout(() => setSavedNotice(false), 3000); };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-accent-200 border-t-accent-600 rounded-full animate-spin" />
          <Sparkles size={20} className="text-accent-400 absolute inset-0 m-auto" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">콘텐츠 생성 중...</p>
          <p className="text-xs text-gray-500 mt-1">AI가 최적의 PR 콘텐츠를 작성하고 있습니다</p>
        </div>
      </div>
    );
  }

  if (!generatedContent) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 gap-4">
        <div className="p-4 bg-gray-100 rounded-2xl">
          <Sparkles size={32} className="text-gray-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold text-gray-700">결과물이 여기에 표시됩니다</p>
          <p className="text-xs text-gray-500 mt-1">STEP 1-3을 완료하고 생성 버튼을 누르세요</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {showSaveModal && <SaveModal onClose={() => setShowSaveModal(false)} onSaved={handleSaved} />}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle size={16} className="text-green-500" />
          <span className="text-sm font-semibold text-gray-800">생성 완료</span>
          <span className="text-xs text-gray-500">
            {new Date(generatedContent.generatedAt).toLocaleTimeString("ko-KR")}
          </span>
          {savedNotice && (
            <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
              <Check size={11} /> 저장됨
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <button
              onClick={() => setShowSaveModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-gray-300 text-gray-700 hover:border-gray-900 hover:bg-gray-50 font-medium transition-all"
            >
              <Save size={12} /> 저장
            </button>
          ) : (
            <button
              onClick={() => {
                const el = document.querySelector<HTMLButtonElement>("[data-auth-trigger]");
                el?.click();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-500 hover:border-gray-400 transition-all"
            >
              <LogIn size={12} /> 로그인 후 저장
            </button>
          )}
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-gray-500">
            <RotateCcw size={13} />
            초기화
          </Button>
        </div>
      </div>

      <div className="flex gap-1 flex-wrap">
        {TABS.map((tab) => {
          const hasContent =
            tab.key === "press_release" ? !!generatedContent.pressRelease :
            tab.key === "newsletter" ? !!generatedContent.newsletter :
            tab.key === "sns" ? !!generatedContent.sns :
            tab.key === "brunch" ? !!generatedContent.brunch :
            tab.key === "youtube" ? !!generatedContent.youtube :
            tab.key === "image_guide" ? !!generatedContent.imageGuide :
            !!generatedContent.qcReport;

          if (!hasContent) return null;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                activeTab === tab.key ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="overflow-y-auto">
        {activeTab === "press_release" && <PressReleaseView data={generatedContent.pressRelease} />}
        {activeTab === "newsletter" && <NewsletterView data={generatedContent.newsletter} />}
        {activeTab === "sns" && <SnsView data={generatedContent.sns} />}
        {activeTab === "brunch" && <BrunchView data={generatedContent.brunch} />}
        {activeTab === "youtube" && <YoutubeView data={generatedContent.youtube} />}
        {activeTab === "image_guide" && <ImageGuideView data={generatedContent.imageGuide} />}
        {activeTab === "qc_report" && <QCView data={generatedContent.qcReport} />}
      </div>
    </div>
  );
}
