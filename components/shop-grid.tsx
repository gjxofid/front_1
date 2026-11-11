"use client";

import { ShopCard } from "@/components/shop-card";
import { getFeaturedShops, getRating, getShop, getShops, type Shop } from "@/lib/data";
import { useDB } from "@/lib/use-db";

/** ids를 주면 그 서점들만, featured면 이번 주 추천만, 둘 다 없으면 전체. tail은 마지막 칸에 덧붙인다 */
export function ShopGrid({ ids, featured, shops, tail }: { ids?: string[]; featured?: boolean; shops?: Shop[]; tail?: React.ReactNode }) {
  const db = useDB();
  const list =
    shops ??
    (ids
      ? ids.map((id) => getShop(id, db)).filter((s): s is Shop => !!s)
      : featured
        ? getFeaturedShops(db)
        : getShops(db));

  if (list.length === 0) return <p className="text-muted-foreground">조건에 맞는 서점이 없어요.</p>;
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((shop) => (
        <li key={shop.id} className="flex">
          <ShopCard shop={shop} rating={getRating(shop.id, db)} />
        </li>
      ))}
      {tail && <li className="flex">{tail}</li>}
    </ul>
  );
}
