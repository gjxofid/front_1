import type { Metadata } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const sans = Noto_Sans_KR({ variable: "--font-sans-kr", weight: ["400", "500", "700"], preload: false });
const serif = Noto_Serif_KR({ variable: "--font-serif-kr", weight: ["600", "700"], preload: false });

export const metadata: Metadata = {
  title: { default: "책방지도", template: "%s | 책방지도" },
  description: "동네 독립서점과 북카페를 찾고, 오늘 갈 곳을 고르는 곳.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[1100] focus:rounded focus:bg-card focus:px-3 focus:py-2"
        >
          본문으로 건너뛰기
        </a>
        {/* 서점 상세처럼 주소가 런타임에 정해지는 페이지에서는 메뉴가 잠깐 늦게 뜬다 */}
        <Suspense
          fallback={
            <header className="border-b border-border px-4 py-3 sm:px-6">
              <Link href="/" className="mx-auto block max-w-6xl font-heading text-2xl font-bold text-walnut">
                책방지도
              </Link>
            </header>
          }
        >
          <SiteHeader />
        </Suspense>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-border px-4 py-6 text-sm text-muted-foreground">
          <div className="mx-auto max-w-6xl">
            책방지도에 실린 서점은 모두 예시로 지어낸 곳입니다.{" "}
            <Link href="/about" className="underline underline-offset-4">사이트 소개</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
