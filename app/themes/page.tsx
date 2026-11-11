import type { Metadata } from "next";
import { ThemeList } from "@/components/theme-list";

export const metadata: Metadata = { title: "큐레이션 테마" };

export default function ThemesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1>큐레이션 테마</h1>
      <p className="max-w-prose text-muted-foreground">날씨, 시간, 함께 가는 사람에 맞춰 서점을 골라 묶었어요.</p>
      <ThemeList />
    </div>
  );
}
