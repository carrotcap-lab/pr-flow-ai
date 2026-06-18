"use client";

import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";

interface AuthState {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  setSession: (session: Session | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  initialized: false,

  setSession: (session) => set({ session, user: session?.user ?? null, initialized: true }),

  logout: () => set({ session: null, user: null }),
}));

// 현재 액세스 토큰 반환 (API 호출에 사용)
export function getToken(): string | null {
  return useAuthStore.getState().session?.access_token ?? null;
}

// 이메일에서 아이디 추출 (userId@prflow.app → userId)
export function displayId(user: User | null): string {
  if (!user) return "";
  return user.email?.replace("@prflow.app", "") ?? user.id.slice(0, 8);
}
