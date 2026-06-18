"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Copy, Check } from "lucide-react";

interface ContentCardProps {
  label?: string;
  content: string;
  className?: string;
  variant?: "default" | "highlight" | "code";
}

export function ContentCard({ label, content, className, variant = "default" }: ContentCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      "rounded-xl border group relative",
      variant === "highlight" && "bg-accent-50 border-accent-200",
      variant === "code" && "bg-gray-900 border-gray-700",
      variant === "default" && "bg-white border-gray-200",
      className
    )}>
      {label && (
        <div className={cn(
          "flex items-center justify-between px-4 py-2.5 border-b",
          variant === "highlight" && "border-accent-200",
          variant === "code" && "border-gray-700",
          variant === "default" && "border-gray-100"
        )}>
          <span className={cn(
            "text-xs font-semibold uppercase tracking-wide",
            variant === "highlight" && "text-accent-700",
            variant === "code" && "text-gray-400",
            variant === "default" && "text-gray-500"
          )}>
            {label}
          </span>
          <button
            onClick={handleCopy}
            className={cn(
              "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs transition-all opacity-0 group-hover:opacity-100",
              copied ? "text-green-600 bg-green-50" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            )}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "복사됨" : "복사"}
          </button>
        </div>
      )}
      <div className={cn(
        "px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
        variant === "highlight" && "text-accent-900",
        variant === "code" && "text-gray-300 font-mono text-xs",
        variant === "default" && "text-gray-700"
      )}>
        {content}
      </div>
    </div>
  );
}
