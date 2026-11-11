"use client";

import Link from "next/link";
import { getFeaturedShops } from "@/lib/data";
import { useDB } from "@/lib/use-db";

// 책 더미처럼 보이도록 책마다 폭과 들여쓰기를 조금씩 다르게 둔다
// 더미 안에서 색이 겹치지 않게 순서대로 칠한다 (walnut, moss, oxblood, ochre, slate-moss)
const COLORS = ["#5b3a24", "#2e5a43", "#6b2e2a", "#7d5e37", "#3e4a3a"];
const SHAPES = [
  "w-full",
  "ml-[5%] w-[90%]",
  "ml-[2%] w-[94%]",
  "ml-[7%] w-[86%]",
  "ml-[3%] w-[92%]",
];

/** 이번 주 추천 서점을 가로로 눕힌 책 더미로 보여 준다 (최대 5권) */
export function BookPile() {
  const shops = getFeaturedShops(useDB()).slice(0, 5);
  if (shops.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1 border-b-[3px] border-walnut pb-px">
      {shops.map((shop, i) => (
        <li key={shop.id} className={SHAPES[i % SHAPES.length]}>
          <Link
            href={`/shops/${shop.id}`}
            className="book group flex h-12 items-center justify-between gap-3 rounded-[3px] px-4 text-[#f7f1e4] shadow-[inset_0_-3px_0_rgb(0_0_0_/_0.18),inset_6px_0_0_rgb(255_255_255_/_0.08)]"
            style={{ backgroundColor: COLORS[i % COLORS.length] }}
          >
            <span className="font-heading text-lg font-medium tracking-[-0.03em]">{shop.name}</span>
            {/* 마우스·포커스가 오면 지역 대신 "보러 가기"로 바뀌어 링크라는 것을 알린다 */}
            <span className="text-sm opacity-90 group-hover:hidden group-focus-visible:hidden">
              {shop.district}
              {shop.hasCafe && ", 카페"}
            </span>
            <span aria-hidden className="hidden text-sm font-medium group-hover:inline group-focus-visible:inline">
              보러 가기
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
