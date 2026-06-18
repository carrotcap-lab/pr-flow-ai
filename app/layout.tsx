import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "PR Flow AI — AI 기반 PR 콘텐츠 자동 생성",
  description:
    "보도자료, 뉴스레터, SNS, 브런치, 유튜브까지 — 기본 자료 한 번으로 모든 채널 콘텐츠를 완성합니다.",
  keywords: ["PR", "보도자료", "뉴스레터", "SNS", "AI", "콘텐츠 생성"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased">
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
