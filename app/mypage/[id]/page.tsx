"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore, getToken } from "@/store/authStore";
import { ArrowLeft, Loader2, Calendar, Building2 } from "lucide-react";
import type { GeneratedContent } from "@/lib/types";
import { SavedContentView } from "@/components/output/SavedContentView";

interface SavedItem {
  id: string;
  title: string;
  company_name: string;
  topic: string;
  output_types: string[];
  content: GeneratedContent;
  created_at: string;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function ContentDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);
  const [item, setItem] = useState<SavedItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) return;
    if (!user) { router.push("/"); return; }
    const token = getToken();
    if (!token) return;
    fetch(`/api/contents/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        if (data.content) setItem(data.content);
        else setError("콘텐츠를 찾을 수 없습니다.");
      })
      .catch(() => setError("불러오기 실패"))
      .finally(() => setLoading(false));
  }, [id, initialized, user, router]);

  if (loading || !initialized) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 size={28} className="animate-spin text-gray-400" /></div>;
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-gray-500 mb-4">{error ?? "콘텐츠를 찾을 수 없습니다."}</p>
        <Link href="/mypage" className="text-sm underline underline-offset-4 text-gray-700">← 마이페이지로 돌아가기</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/mypage" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={15} /> 마이페이지
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">{item.title}</h1>
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
          {item.company_name && <span className="flex items-center gap-1"><Building2 size={11} /> {item.company_name}</span>}
          {item.topic && <span>{item.topic}</span>}
          <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(item.created_at)}</span>
        </div>
      </div>
      <SavedContentView content={item.content} />
    </div>
  );
}
