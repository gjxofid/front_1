"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { ShopArt } from "@/components/shop-art";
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
        <h1>서점을 찾을 수 없어요</h1>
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
    <article className="flex flex-col gap-6">
      <title>{`${shop.name} | 책방지도`}</title>
      <p className="text-sm text-muted-foreground">
        <Link href="/shops" className="underline underline-offset-4">
          서점 찾기
        </Link>{" "}
        / {shop.district}
      </p>
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-1">
          <h1>{shop.name}</h1>
          <p className="text-muted-foreground">
            {shop.district}
            {shop.hasCafe && ", 카페 있음"}
            {", "}
            {rating.count > 0 ? `별점 ${rating.avg.toFixed(1)} (리뷰 ${rating.count}개)` : "아직 리뷰 없음"}
          </p>
        </div>
        <div className="flex items-center gap-3 sm:pt-2">
          <p role="status" className="text-sm text-muted-foreground">
            {status}
          </p>
          <Button onClick={onBookmark} variant={saved ? "outline" : "default"} className="h-11 px-4" aria-pressed={saved}>
            {saved ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
            {saved ? "저장됨" : "저장하기"}
          </Button>
        </div>
      </header>
      <ShopArt shop={shop} className="h-20 w-full rounded-md sm:h-24" />

      {/* 모바일 순서: 소개 → 방문 정보·지도 → 리뷰. 넓은 화면에서는 방문 정보가 오른쪽 열에 붙는다 */}
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:grid-rows-[auto_1fr]">
          <section aria-labelledby="about-title" className="flex min-w-0 max-w-prose flex-col gap-3">
            <h2 id="about-title">서점 소개</h2>
            <p className="text-[17px]">{shop.description}</p>
            <p className="text-moss">
              <span className="sr-only">분위기: </span>
              {shop.moodTags.map((t) => `#${t.replace(/ /g, "")}`).join(" ")}
            </p>
          </section>

        <aside aria-label="방문 정보" className="flex flex-col gap-4 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <dl className="grid grid-cols-[4.5rem_1fr] gap-y-2 rounded-md border border-border bg-card p-4">
            <dt className="text-muted-foreground">영업시간</dt>
            <dd>{shop.hours}</dd>
            <dt className="text-muted-foreground">주소</dt>
            <dd>{shop.address}</dd>
            <dt className="text-muted-foreground">카페</dt>
            <dd>{shop.hasCafe ? "있음" : "없음"}</dd>
          </dl>
          <section aria-labelledby="location-title" className="flex flex-col gap-2">
            <h2 id="location-title" className="sr-only">
              위치
            </h2>
            <MapWhenVisible>
              <LeafletMap shops={[shop]} initial={shop} onSelect={() => {}} />
            </MapWhenVisible>
          </section>
        </aside>
        <div className="min-w-0 lg:col-start-1">
          <Reviews shopId={shop.id} />
        </div>
      </div>
    </article>
  );
}

/** 지도(외부 타일)는 화면 위쪽 60% 안으로 들어올 때 불러온다. 모바일 첫 화면을 느리게 만들지 않기 위해서다. */
function MapWhenVisible({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShow(true);
        io.disconnect();
      }
    }, { rootMargin: "0px 0px -40% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-64 overflow-hidden rounded-md border border-border bg-muted">
      {show ? children : <p className="p-4 text-sm text-muted-foreground">지도를 불러오는 중이에요.</p>}
    </div>
  );
}
