import type { Metadata } from "next";
import Link from "next/link";
import { getThemes } from "@/lib/data";

export const metadata: Metadata = { title: "큐레이션 테마" };

export default function ThemesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl font-bold">큐레이션 테마</h1>
      <p className="max-w-prose text-muted-foreground">날씨, 시간, 함께 가는 사람에 맞춰 서점을 골라 묶었어요.</p>
      <ul className="flex flex-col divide-y divide-border border-y border-border">
        {getThemes().map((t) => (
          <li key={t.slug}>
            <Link href={`/themes/${t.slug}`} className="flex flex-col gap-1 py-5 hover:bg-secondary sm:px-2">
              <span className="font-heading text-2xl font-semibold text-walnut">{t.title}</span>
              <span className="text-muted-foreground">
                {t.description} 서점 {t.shopIds.length}곳.
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
