"use client";

import { useState } from "react";
import { ContentCard } from "./ContentCard";
import { cn } from "@/lib/utils";
import {
  Newspaper, Mail, Hash, BookOpen, Youtube, Image, ShieldCheck,
  CheckCircle, AlertTriangle, XCircle, Copy, Check, FileText, FileDown,
} from "lucide-react";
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

function buildMD(d: PressReleaseContent): string {
  const lines = [`# ${d.headline}`, `## ${d.subheadline}`, ``, `**${d.dateline}**`, ``, `---`, ``, d.leadParagraph, ``];
  d.bodyParagraphs.forEach((p) => lines.push(p, ``));
  lines.push(`> "${d.quote}"`, `>`, `> — ${d.quoteAttribution}`, ``, `---`, ``, `**회사 소개**`, ``, d.boilerplate, ``, `**언론 문의**`, ``, d.contactInfo);
  if (d.imageCaption) lines.push(``, `*이미지 캡션: ${d.imageCaption}*`);
  return lines.join("\n");
}

function buildHtml(d: PressReleaseContent): string {
  const bodyHtml = d.bodyParagraphs.map((p) => `<p>${p}</p>`).join("");
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"/><title>${d.headline}</title><style>*{box-sizing:border-box}body{font-family:'Malgun Gothic',sans-serif;max-width:780px;margin:0 auto;padding:48px 40px;color:#1a1a1a;line-height:1.85;font-size:14px}h1{font-size:26px;font-weight:900;margin:0 0 8px}h2{font-size:15px;color:#555;font-weight:500;margin:0 0 16px}.dateline{font-size:12px;color:#888;border-bottom:1px solid #e5e7eb;padding-bottom:12px;margin-bottom:20px}.lead{font-size:15px;font-weight:600;margin-bottom:20px}p{margin:0 0 16px;font-size:14px;color:#333}blockquote{border-left:4px solid #111;margin:24px 0;padding:12px 16px;background:#f9f9f9}blockquote p{font-style:italic;margin:0 0 6px}blockquote footer{font-size:12px;color:#555}.footer{border-top:1px solid #e5e7eb;margin-top:28px;padding-top:20px}.footer-label{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#888;margin:0 0 4px}.footer p{font-size:13px;color:#444;margin:0 0 12px}@media print{body{padding:24px}}</style></head><body><h1>${d.headline}</h1><h2>${d.subheadline}</h2><div class="dateline">${d.dateline}</div><p class="lead">${d.leadParagraph}</p>${bodyHtml}<blockquote><p>"${d.quote}"</p><footer>— ${d.quoteAttribution}</footer></blockquote><div class="footer"><p class="footer-label">회사 소개</p><p>${d.boilerplate}</p><p class="footer-label">언론 문의</p><p>${d.contactInfo}</p></div></body></html>`;
}

function PressReleaseView({ data }: { data: GeneratedContent["pressRelease"] }) {
  if (!data) return null;
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => { await navigator.clipboard.writeText(buildMD(data)); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const handleMD = () => { const blob = new Blob([buildMD(data)], { type: "text/markdown;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `press-release.md`; a.click(); };
  const handlePDF = () => { const w = window.open("", "_blank", "width=900,height=700"); if (!w) return; w.document.open(); w.document.write(buildHtml(data)); w.document.close(); w.addEventListener("load", () => setTimeout(() => { w.focus(); w.print(); }, 300)); };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">보도자료 미리보기</span>
        <div className="flex gap-1.5">
          <button onClick={handleCopy} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-gray-400 hover:bg-gray-50 transition-all">
            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}{copied ? "복사됨" : "전체 복사"}
          </button>
          <button onClick={handleMD} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-700 hover:bg-blue-50 transition-all"><FileText size={12} />MD</button>
          <button onClick={handlePDF} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-600 hover:bg-red-50 transition-all"><FileDown size={12} />PDF</button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-7 py-6">
          <h1 className="text-[22px] font-black text-gray-950 leading-tight mb-2 tracking-tight">{data.headline}</h1>
          <p className="text-sm text-gray-500 font-medium mb-4">{data.subheadline}</p>
          <div className="text-xs text-gray-400 border-b border-gray-100 pb-4 mb-5">{data.dateline}</div>
          <p className="text-sm font-semibold text-gray-800 leading-relaxed mb-5 border-l-2 border-gray-900 pl-3">{data.leadParagraph}</p>
          <div className="space-y-4">{data.bodyParagraphs.map((p, i) => <p key={i} className="text-[13.5px] text-gray-700 leading-relaxed">{p}</p>)}</div>
          <blockquote className="my-6 pl-4 border-l-4 border-gray-900 bg-gray-50 py-3 pr-3 rounded-r-lg">
            <p className="text-sm italic text-gray-700 mb-1.5">"{data.quote}"</p>
            <footer className="text-xs text-gray-500">— {data.quoteAttribution}</footer>
          </blockquote>
          <div className="border-t border-gray-100 mt-5 pt-5 space-y-4">
            <div><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">회사 소개</p><p className="text-xs text-gray-600 leading-relaxed">{data.boilerplate}</p></div>
            <div><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">언론 문의</p><p className="text-xs text-gray-600">{data.contactInfo}</p></div>
            {data.imageCaption && <div><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">이미지 캡션</p><p className="text-xs text-gray-500 italic">{data.imageCaption}</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function MarkdownBlock({ label, content }: { label: string; content: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-gray-200 bg-white group overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-gray-50">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
        <button onClick={async () => { await navigator.clipboard.writeText(content); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs transition-all opacity-0 group-hover:opacity-100 text-gray-500 hover:text-gray-700 hover:bg-white">
          {copied ? <Check size={12} /> : <Copy size={12} />}{copied ? "복사됨" : "복사"}
        </button>
      </div>
      <div className="px-5 py-4 prose prose-sm prose-gray max-w-none prose-headings:font-bold prose-p:text-gray-700 prose-p:leading-relaxed">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}

function NewsletterView({ data }: { data: GeneratedContent["newsletter"] }) {
  if (!data) return null;
  const fullText = [`**제목:** ${data.subject}`, `**프리헤더:** ${data.preheader}`, "", data.greeting, "", data.mainContent, "", `> **${data.ctaText}**`, "", data.closing].join("\n");
  return (
    <div className="space-y-4">
      <ContentCard label="이메일 제목" content={data.subject} variant="highlight" />
      <ContentCard label="프리헤더" content={data.preheader} />
      <div className="rounded-xl border-2 border-gray-200 bg-white overflow-hidden">
        <div className="px-6 py-5 bg-gray-50 border-b border-gray-200">
          <div className="font-semibold text-gray-900 text-sm">제목: {data.subject}</div>
          <div className="text-xs text-gray-500 mt-0.5">미리보기: {data.preheader}</div>
        </div>
        <div className="px-6 py-5 prose prose-sm prose-gray max-w-none">
          <ReactMarkdown>{data.greeting}</ReactMarkdown>
          <hr className="my-4 border-gray-100" />
          <ReactMarkdown>{data.mainContent}</ReactMarkdown>
          <div className="my-5 flex justify-center"><span className="inline-block px-6 py-3 bg-gray-900 text-white font-semibold rounded-xl text-sm">{data.ctaText}</span></div>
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
  return <div className="space-y-4"><ContentCard label="인스타그램" content={data.instagram} /><ContentCard label="페이스북" content={data.facebook} /><ContentCard label="스레드" content={data.threads} /><ContentCard label="카카오" content={data.kakao} /><ContentCard label="해시태그" content={data.hashtags.map((h) => `#${h}`).join(" ")} variant="highlight" /></div>;
}

function BrunchView({ data }: { data: GeneratedContent["brunch"] }) {
  if (!data) return null;
  return <div className="space-y-4"><ContentCard label="제목" content={data.title} variant="highlight" /><ContentCard label="부제목" content={data.subtitle} /><ContentCard label="본문" content={data.content} /><ContentCard label="태그" content={data.tags.join(", ")} /></div>;
}

function YoutubeView({ data }: { data: GeneratedContent["youtube"] }) {
  if (!data) return null;
  return <div className="space-y-4"><ContentCard label="유튜브 제목" content={data.title} variant="highlight" /><ContentCard label="영상 설명" content={data.description} /><ContentCard label="태그" content={data.tags.join(", ")} />{data.chapters && data.chapters.length > 0 && <ContentCard label="챕터" content={data.chapters.join("\n")} />}</div>;
}

function ImageGuideView({ data }: { data: GeneratedContent["imageGuide"] }) {
  if (!data) return null;
  return <div className="space-y-4"><ContentCard label="대표 이미지 컨셉" content={data.mainImageConcept} variant="highlight" /><ContentCard label="썸네일 가이드" content={data.thumbnailGuide} />{data.infographicIdeas.map((idea, i) => <ContentCard key={i} label={`인포그래픽 아이디어 ${i + 1}`} content={idea} />)}<ContentCard label="SNS 이미지 스펙" content={data.socialImageSpecs} /></div>;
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
        <div><div className="text-sm font-semibold text-gray-700">종합 품질 점수</div><div className="text-xs text-gray-500">/100점</div></div>
        <div className="flex-1 ml-4"><div className="w-full bg-gray-200 rounded-full h-2"><div className="h-2 rounded-full bg-gradient-to-r from-green-400 to-green-600" style={{ width: `${data.overallScore}%` }} /></div></div>
      </div>
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">사실 확인</h4>
        <div className="space-y-2">{data.factChecklist.map((item, i) => { const cfg = statusConfig[item.status]; return (<div key={i} className={cn("flex items-start gap-2 p-2.5 rounded-lg border", cfg.bg, cfg.border)}><span className={cn("flex-shrink-0 mt-0.5", cfg.color)}>{cfg.icon}</span><div><p className="text-sm text-gray-800">{item.claim}</p>{item.notes && <p className="text-xs text-gray-500 mt-0.5">{item.notes}</p>}</div></div>); })}</div>
      </div>
      <div><h4 className="text-sm font-semibold text-gray-700 mb-2">리스크 분석</h4><div className="space-y-1.5">{data.riskAnalysis.map((risk, i) => <div key={i} className="flex items-start gap-2 p-2.5 bg-orange-50 border border-orange-200 rounded-lg"><AlertTriangle size={14} className="text-orange-500 flex-shrink-0 mt-0.5" /><p className="text-xs text-orange-800">{risk}</p></div>)}</div></div>
      <div><h4 className="text-sm font-semibold text-gray-700 mb-2">법적 고려사항</h4><div className="space-y-1.5">{data.legalConsiderations.map((item, i) => <div key={i} className="flex items-start gap-2 p-2.5 bg-blue-50 border border-blue-200 rounded-lg"><ShieldCheck size={14} className="text-blue-500 flex-shrink-0 mt-0.5" /><p className="text-xs text-blue-800">{item}</p></div>)}</div></div>
      <div><h4 className="text-sm font-semibold text-gray-700 mb-2">개선 권고사항</h4><div className="space-y-1.5">{data.recommendations.map((rec, i) => <ContentCard key={i} content={`${i + 1}. ${rec}`} />)}</div></div>
    </div>
  );
}

export function SavedContentView({ content }: { content: GeneratedContent }) {
  const [activeTab, setActiveTab] = useState<TabKey>("press_release");

  const availableTabs = TABS.filter((tab) => {
    if (tab.key === "press_release") return !!content.pressRelease;
    if (tab.key === "newsletter") return !!content.newsletter;
    if (tab.key === "sns") return !!content.sns;
    if (tab.key === "brunch") return !!content.brunch;
    if (tab.key === "youtube") return !!content.youtube;
    if (tab.key === "image_guide") return !!content.imageGuide;
    return !!content.qcReport;
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 flex-wrap">
        {availableTabs.map((tab) => (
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
        ))}
      </div>

      <div>
        {activeTab === "press_release" && <PressReleaseView data={content.pressRelease} />}
        {activeTab === "newsletter" && <NewsletterView data={content.newsletter} />}
        {activeTab === "sns" && <SnsView data={content.sns} />}
        {activeTab === "brunch" && <BrunchView data={content.brunch} />}
        {activeTab === "youtube" && <YoutubeView data={content.youtube} />}
        {activeTab === "image_guide" && <ImageGuideView data={content.imageGuide} />}
        {activeTab === "qc_report" && <QCView data={content.qcReport} />}
      </div>
    </div>
  );
}
