import Link from "next/link";
import { Star } from "lucide-react";
import { ShopArt } from "@/components/shop-art";
import type { Shop } from "@/lib/data";

export function ShopCard({ shop, rating }: { shop: Shop; rating: { avg: number; count: number } }) {
  return (
    <article className="relative flex h-full w-full flex-col overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-walnut">
      <ShopArt shop={shop} decorative className="h-16 w-full sm:h-20" />
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-sans text-lg font-semibold tracking-[-0.01em]">
            <Link href={`/shops/${shop.id}`} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-moss">
              {shop.name}
            </Link>
          </h3>
          {rating.count > 0 && (
            <p className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground">
              <Star className="size-3.5 fill-current text-walnut" aria-hidden />
              {rating.avg.toFixed(1)}
              <span className="sr-only">점, 리뷰 {rating.count}개</span>
            </p>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {shop.district}
          {shop.hasCafe && ", 카페 있음"}
        </p>
        <p className="line-clamp-2 text-[15px]">{shop.description}</p>
        <p className="mt-auto pt-2 text-sm text-moss">
          <span className="sr-only">분위기: </span>
          {shop.moodTags.map((t) => `#${t.replace(/ /g, "")}`).join(" ")}
        </p>
      </div>
    </article>
  );
}
