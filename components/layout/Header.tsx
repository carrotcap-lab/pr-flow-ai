"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore, displayId } from "@/store/authStore";
import { supabase } from "@/lib/supabase";
import { AuthModal } from "@/components/auth/AuthModal";
import { Zap, BookOpen, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);
  const initialized = useAuthStore((s) => s.initialized);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    // 현재 세션 불러오기
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    // 세션 변경 구독
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, [setSession]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    logout();
  };

  if (!initialized) return <header className="h-14 border-b border-gray-100" />;

  const navLinks = [
    { href: "/generator", label: "콘텐츠 생성", icon: <Zap size={14} /> },
    ...(user ? [{ href: "/mypage", label: "마이페이지", icon: <BookOpen size={14} /> }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-black text-gray-900 text-lg tracking-tight">
            <span className="p-1 bg-gray-900 text-white rounded-lg"><Zap size={14} /></span>
            PR Flow
          </Link>

          <nav className="flex items-center gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                  pathname === l.href ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                )}
              >
                {l.icon}{l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg">
                  <User size={13} className="text-gray-400" />
                  <span className="text-sm text-gray-700 font-medium">{displayId(user)}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <LogOut size={14} /> 로그아웃
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                data-auth-trigger="true"
                className="px-4 py-1.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                로그인 / 가입
              </button>
            )}
          </div>
        </div>
      </header>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
