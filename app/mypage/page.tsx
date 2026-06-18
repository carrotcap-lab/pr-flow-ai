"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore, getToken, displayId } from "@/store/authStore";
import {
  BookOpen, Newspaper, Mail, Hash, Youtube, Image, ShieldCheck,
  Trash2, Pencil, Eye, Calendar, Building2, Check, X as XIcon,
  Loader2, PlusCircle,
} from "lucide-react";

interface SavedItem {
  id: string;
  user_id: string;
  title: string;
  company_name: string;
  topic: string;
  output_types: string[];
  content: unknown;
  created_at: string;
  updated_at: string;
}

const TYPE_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  press_release: { label: "보도자료", icon: <Newspaper size={11} />, color: "bg-blue-50 text-blue-600" },
  newsletter: { label: "뉴스레터", icon: <Mail size={11} />, color: "bg-purple-50 text-purple-600" },
  sns: { label: "SNS", icon: <Hash size={11} />, color: "bg-pink-50 text-pink-600" },
  brunch: { label: "브런치", icon: <BookOpen size={11} />, color: "bg-amber-50 text-amber-600" },
  youtube: { label: "유튜브", icon: <Youtube size={11} />, color: "bg-red-50 text-red-600" },
  image_guide: { label: "이미지", icon: <Image size={11} />, color: "bg-green-50 text-green-600" },
  qc_report: { label: "QC", icon: <ShieldCheck size={11} />, color: "bg-gray-100 text-gray-600" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function InlineEdit({ current, onSave, onCancel }: { current: string; onSave: (v: string) => void; onCancel: () => void }) {
  const [val, setVal] = useState(current);
  return (
    <div className="flex items-center gap-1.5 flex-1 min-w-0">
      <input
        autoFocus
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSave(val); if (e.key === "Escape") onCancel(); }}
        className="flex-1 min-w-0 border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
      />
      <button onClick={() => onSave(val)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check size={14} /></button>
      <button onClick={onCancel} className="p-1 text-gray-400 hover:bg-gray-100 rounded"><XIcon size={14} /></button>
    </div>
  );
}

export default function MyPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const initialized = useAuthStore((s) => s.initialized);

  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchContents = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/contents", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setItems(data.contents ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialized) return;
    if (!user) { router.push("/"); return; }
    fetchContents();
  }, [initialized, user, router, fetchContents]);

  const handleRename = async (id: string, title: string) => {
    const token = getToken();
    if (!token || !title.trim()) { setEditingId(null); return; }
    const res = await fetch(`/api/contents/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((item) => (item.id === id ? data.content : item)));
    }
    setEditingId(null);
  };

  const handleDelete = async (id: string) => {
    const token = getToken();
    if (!token) return;
    setDeletingId(id);
    const res = await fetch(`/api/contents/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setItems((prev) => prev.filter((item) => item.id !== id));
    setDeletingId(null);
  };

  if (!initialized || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 size={28} className="animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900">마이페이지</h1>
          <p className="text-sm text-gray-500 mt-1">
            저장된 PR 콘텐츠 {items.length}개 · {displayId(user)}
          </p>
        </div>
        <Link href="/generator" className="flex items-center gap-2 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl transition-colors">
          <PlusCircle size={15} /> 새 콘텐츠 생성
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="p-5 bg-gray-100 rounded-2xl"><BookOpen size={36} className="text-gray-400" /></div>
          <div>
            <p className="font-semibold text-gray-700">저장된 콘텐츠가 없습니다</p>
            <p className="text-sm text-gray-400 mt-1">콘텐츠를 생성한 뒤 저장 버튼을 눌러보세요</p>
          </div>
          <Link href="/generator" className="text-sm text-gray-900 underline underline-offset-4 font-medium">콘텐츠 생성하러 가기 →</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-2xl p-5 hover:border-gray-300 hover:shadow-sm transition-all group">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  {editingId === item.id ? (
                    <InlineEdit current={item.title} onSave={(v) => handleRename(item.id, v)} onCancel={() => setEditingId(null)} />
                  ) : (
                    <h2 className="font-bold text-gray-900 text-base truncate">{item.title}</h2>
                  )}
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    {item.company_name && <span className="flex items-center gap-1"><Building2 size={11} /> {item.company_name}</span>}
                    {item.topic && <span className="truncate max-w-[200px]">{item.topic}</span>}
                    <span className="flex items-center gap-1"><Calendar size={11} /> {formatDate(item.created_at)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {(item.output_types ?? []).map((t) => {
                      const m = TYPE_META[t];
                      if (!m) return null;
                      return (
                        <span key={t} className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${m.color}`}>
                          {m.icon} {m.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <Link href={`/mypage/${item.id}`} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-gray-400 hover:bg-gray-50 transition-all">
                    <Eye size={12} /> 보기
                  </Link>
                  <button onClick={() => setEditingId(item.id)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:border-gray-400 hover:bg-gray-50 transition-all">
                    <Pencil size={12} /> 수정
                  </button>
                  <button onClick={() => handleDelete(item.id)} disabled={deletingId === item.id} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-all">
                    {deletingId === item.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} 삭제
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
