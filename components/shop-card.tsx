import Link from "next/link";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ShopArt } from "@/components/shop-art";
import type { Shop } from "@/lib/data";

export function ShopCard({ shop, rating }: { shop: Shop; rating: { avg: number; count: number } }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-card">
      <ShopArt shop={shop} className="aspect-[16/9] w-full" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-xl font-semibold">
          <Link href={`/shops/${shop.id}`} className="after:absolute after:inset-0 hover:underline">
            {shop.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">
          {shop.district}
          {shop.hasCafe && ", 카페 있음"}
          {rating.count > 0 && (
            <span className="ml-2 inline-flex items-center gap-1">
              <Star className="size-3.5 fill-current" aria-hidden />
              <span>
                {rating.avg.toFixed(1)}
                <span className="sr-only">점</span> ({rating.count}개 리뷰)
              </span>
            </span>
          )}
        </p>
        <p className="line-clamp-2 text-sm">{shop.description}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2" aria-label="분위기">
          {shop.moodTags.map((t) => (
            <li key={t}>
              <Badge variant="secondary">{t}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
