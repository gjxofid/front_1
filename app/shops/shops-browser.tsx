"use client";

import { useState, useSyncExternalStore } from "react";
import { ShopGrid } from "@/components/shop-grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDistricts, getRating, getShops, MOOD_TAGS } from "@/lib/data";
import { useDB } from "@/lib/use-db";

const SORTS = { name: "이름순", rating: "별점 높은 순", newest: "새로 실린 순" } as const;
type Sort = keyof typeof SORTS;
const noSubscribe = () => () => {};
const selectClass = "h-11 w-full rounded-md border border-input bg-card px-3";

export function ShopsBrowser() {
  const db = useDB();
  // 홈 검색창이 넘긴 ?q=. useSearchParams 대신 읽어서 목록 전체를 미리 HTML로 그릴 수 있게 한다 (레이아웃 밀림 방지)
  const urlQ = useSyncExternalStore(noSubscribe, () => new URLSearchParams(location.search).get("q") ?? "", () => "");
  const [typedQ, setQ] = useState<string | null>(null);
  const q = typedQ ?? urlQ;
  const [district, setDistrict] = useState("");
  const [moods, setMoods] = useState<string[]>([]);
  const [cafeOnly, setCafeOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("name");

  const needle = q.trim().toLowerCase();
  const shops = getShops(db)
    .filter(
      (s) =>
        (!needle ||
          [s.name, s.district, s.address, s.description, ...s.moodTags].some((f) => f.toLowerCase().includes(needle))) &&
        (!district || s.district === district) &&
        moods.every((m) => s.moodTags.includes(m)) &&
        (!cafeOnly || s.hasCafe),
    )
    .sort((a, b) =>
      sort === "rating"
        ? getRating(b.id, db).avg - getRating(a.id, db).avg
        : sort === "newest"
          ? b.createdAt.localeCompare(a.createdAt)
          : a.name.localeCompare(b.name, "ko"),
    );

  const reset = () => {
    setQ("");
    setDistrict("");
    setMoods([]);
    setCafeOnly(false);
    setSort("name");
  };

  return (
    <>
      <form
        role="search"
        aria-label="서점 필터"
        onSubmit={(e) => e.preventDefault()}
        className="grid gap-4 rounded-md border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="q">검색어</Label>
          <Input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름, 동네, 분위기" className="h-11" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="district">지역</Label>
          <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className={selectClass}>
            <option value="">전체 지역</option>
            {getDistricts(db).map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="sort">정렬</Label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="sm:col-span-2 lg:col-span-4">
          <legend className="mb-2 text-sm font-medium">분위기 (모두 만족하는 곳만)</legend>
          <div className="flex flex-wrap gap-2">
            {MOOD_TAGS.map((m) => (
              <label
                key={m}
                className="cursor-pointer rounded-full border border-input px-3 py-1.5 text-sm has-checked:border-moss has-checked:bg-moss has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-moss"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={moods.includes(m)}
                  onChange={(e) => setMoods(e.target.checked ? [...moods, m] : moods.filter((x) => x !== m))}
                />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-5 accent-moss" checked={cafeOnly} onChange={(e) => setCafeOnly(e.target.checked)} />
            카페가 있는 곳만
          </label>
          <Button type="button" variant="outline" className="h-10" onClick={reset}>
            필터 초기화
          </Button>
        </div>
      </form>

      <h2 aria-live="polite" className="font-sans text-base font-medium text-foreground">
        서점 {shops.length}곳
      </h2>
      {shops.length === 0 ? (
        <p className="text-muted-foreground">
          조건에 맞는 서점이 없어요. 분위기 선택을 줄이거나{" "}
          <button type="button" onClick={reset} className="text-moss underline underline-offset-4">
            필터를 초기화
          </button>
          해 보세요.
        </p>
      ) : (
        <ShopGrid shops={shops} />
      )}
    </>
  );
}
