import Link from "next/link";
import { getThemes } from "@/lib/data";

/** 테마 목록: 줄 단위로 나눈 조용한 목록, 오른쪽에 서점 수 */
export function ThemeList() {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {getThemes().map((t) => (
        <li key={t.slug}>
          <Link href={`/themes/${t.slug}`} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-4 sm:px-2">
            <span className="font-heading text-xl font-bold tracking-[-0.02em] text-walnut group-hover:underline group-hover:underline-offset-4">
              {t.title}
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">{t.shopIds.length}곳</span>
            <span className="col-span-2 text-[15px] text-muted-foreground sm:col-span-1">{t.description}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
