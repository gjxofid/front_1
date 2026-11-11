"use client";

import { useState, useSyncExternalStore } from "react";
import { ShopGrid } from "@/components/shop-grid";
import { Input } from "@/components/ui/input";
import { getDistricts, getRating, getShops, MOOD_TAGS } from "@/lib/data";
import { useDB } from "@/lib/use-db";

const SORTS = { name: "이름순", rating: "별점 높은 순", newest: "새로 실린 순" } as const;
type Sort = keyof typeof SORTS;
const noSubscribe = () => () => {};
const selectClass = "h-11 min-w-0 flex-1 rounded-md border border-input bg-card px-3 sm:flex-none";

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

  const active = !!(q || district || moods.length || cafeOnly || sort !== "name");
  // 체크 상자를 칩 전체에 투명하게 덮어, 칩 어디를 눌러도 상자가 직접 눌리게 한다
  const chipInput = "absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0";
  const chip =
    "relative shrink-0 cursor-pointer rounded-full border border-input px-3 py-1.5 text-sm hover:border-moss has-checked:border-moss has-checked:bg-moss has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-moss";

  return (
    <>
      <form role="search" aria-label="서점 필터" onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="q" className="sr-only">
            검색어
          </label>
          <Input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="서점 이름, 동네, 분위기로 검색" className="h-11 bg-card sm:flex-1" />
          <div className="flex gap-2">
            <label htmlFor="district" className="sr-only">
              지역
            </label>
            <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className={selectClass}>
              <option value="">전체 지역</option>
              {getDistricts(db).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <label htmlFor="sort" className="sr-only">
              정렬
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={selectClass}>
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        {/* min-w-0: fieldset은 기본으로 내용 폭만큼 늘어나 가로 스크롤을 만든다 */}
        <fieldset className="min-w-0">
          <legend className="sr-only">분위기와 카페 여부 (고른 조건을 모두 만족하는 곳만)</legend>
          {/* 모바일에서는 한 줄로 두고 옆으로 밀어 본다 */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <label className={chip}>
              <input type="checkbox" className={chipInput} checked={cafeOnly} onChange={(e) => setCafeOnly(e.target.checked)} aria-label="카페가 있는 곳만" />
              카페 있음
            </label>
            <span aria-hidden className="mx-1 w-px shrink-0 self-stretch bg-border" />
            {MOOD_TAGS.map((m) => (
              <label key={m} className={chip}>
                <input
                  type="checkbox"
                  className={chipInput}
                  checked={moods.includes(m)}
                  onChange={(e) => setMoods(e.target.checked ? [...moods, m] : moods.filter((x) => x !== m))}
                />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-2">
        <h2 aria-live="polite" className="font-sans text-base font-medium tracking-normal text-foreground">
          서점 {shops.length}곳
        </h2>
        {active && (
          <button type="button" onClick={reset} className="text-sm text-moss underline underline-offset-4">
            필터 초기화
          </button>
        )}
      </div>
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
