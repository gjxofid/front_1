"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { spineColor } from "@/lib/colors";
import { getShops } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import { cn } from "@/lib/utils";

// Leaflet은 window가 필요해서 브라우저에서만 불러온다
const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => <p className="p-4 text-muted-foreground">지도를 불러오는 중이에요.</p>,
});

export function MapView() {
  const shops = getShops(useDB());
  const [selectedId, setSelectedId] = useState<string>();
  const selected = shops.find((s) => s.id === selectedId);

  return (
    <div className="grid gap-4 lg:h-[calc(100dvh-260px)] lg:min-h-[480px] lg:grid-cols-[17rem_1fr]">
      <section aria-labelledby="map-list-title" className="order-2 flex min-h-0 flex-col lg:order-1">
        <h2 id="map-list-title" className="mb-1">
          서점 목록 ({shops.length}곳)
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">이름을 누르면 지도가 그 서점으로 이동해요.</p>
                {/* 모바일은 페이지 자체가 스크롤되므로 목록을 다 펼친다. 넓은 화면에서만 지도 높이에 맞춰 안에서 스크롤 */}
        <ul className="flex flex-col lg:flex-1 lg:overflow-y-auto lg:pb-6 lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]">
          {shops.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === selectedId}
                onClick={() => setSelectedId(s.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-secondary",
                  s.id === selectedId && "bg-secondary font-medium",
                )}
              >
                <span aria-hidden className="h-5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: spineColor(s.id) }} />
                <span className="flex-1">{s.name}</span>
                <span className="text-sm text-muted-foreground">{s.district}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="order-1 h-[60vh] min-h-80 overflow-hidden rounded-md border border-border lg:order-2 lg:h-full" aria-label="서점 위치 지도" role="region">
        <LeafletMap shops={shops} selected={selected} onSelect={setSelectedId} />
      </div>
    </div>
  );
}
