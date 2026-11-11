"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { ShopArt } from "@/components/shop-art";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getBookmarks, getRating, getShop, toggleBookmark } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import { Reviews } from "./reviews";

const LeafletMap = dynamic(() => import("@/app/map/leaflet-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-muted-foreground">지도를 불러오는 중이에요.</p>,
});

export function ShopDetail({ id }: { id: string }) {
  const router = useRouter();
  const db = useDB();
  const shop = getShop(id, db);
  const [status, setStatus] = useState("");

  if (!shop) {
    return (
      <div className="flex flex-col gap-4">
        <title>서점을 찾을 수 없어요 | 책방지도</title>
        <meta name="robots" content="noindex" />
        <h1 className="text-3xl font-bold">서점을 찾을 수 없어요</h1>
        <p>주소가 바뀌었거나 목록에서 내려간 서점이에요.</p>
        <Link href="/shops" className="text-moss underline underline-offset-4">
          서점 목록으로 가기
        </Link>
      </div>
    );
  }

  const saved = getBookmarks(db).includes(shop.id);
  const rating = getRating(shop.id, db);

  const onBookmark = () => {
    const result = toggleBookmark(shop.id);
    if (result === null) router.push(`/login?next=/shops/${shop.id}`);
    else setStatus(result ? "내 서재에 저장했어요." : "저장을 취소했어요.");
  };

  return (
    <article className="flex flex-col gap-8">
      <title>{`${shop.name} | 책방지도`}</title>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <ShopArt shop={shop} className="w-full rounded-md" />
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">
            <Link href="/shops" className="underline underline-offset-4">
              서점 찾기
            </Link>{" "}
            / {shop.district}
          </p>
          <h1 className="text-4xl font-bold">{shop.name}</h1>
          <p>
            {rating.count > 0 ? `별점 ${rating.avg.toFixed(1)} (리뷰 ${rating.count}개)` : "아직 리뷰가 없어요"}
          </p>
          <ul className="flex flex-wrap gap-1.5" aria-label="분위기">
            {shop.moodTags.map((t) => (
              <li key={t}>
                <Badge variant="secondary">{t}</Badge>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <Button onClick={onBookmark} variant={saved ? "outline" : "default"} className="h-11 px-4" aria-pressed={saved}>
              {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
              {saved ? "저장됨" : "저장하기"}
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
              {status}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        <section aria-labelledby="about-title" className="flex max-w-prose flex-col gap-3">
          <h2 id="about-title" className="text-2xl font-semibold">
            서점 소개
          </h2>
          <p>{shop.description}</p>
          <dl className="grid grid-cols-[5rem_1fr] gap-y-2">
            <dt className="text-muted-foreground">영업시간</dt>
            <dd>{shop.hours}</dd>
            <dt className="text-muted-foreground">주소</dt>
            <dd>{shop.address}</dd>
            <dt className="text-muted-foreground">카페</dt>
            <dd>{shop.hasCafe ? "있음" : "없음"}</dd>
          </dl>
        </section>
        <section aria-labelledby="location-title" className="flex flex-col gap-3">
          <h2 id="location-title" className="text-2xl font-semibold">
            위치
          </h2>
          <div className="h-64 overflow-hidden rounded-md border border-border">
            <LeafletMap shops={[shop]} selected={shop} onSelect={() => {}} />
          </div>
        </section>
      </div>

      <Reviews shopId={shop.id} />
    </article>
  );
}
