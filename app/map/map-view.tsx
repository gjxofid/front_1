"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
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
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <section aria-labelledby="map-list-title" className="order-2 lg:order-1">
        <h2 id="map-list-title" className="mb-2 text-xl font-semibold">
          서점 목록 ({shops.length}곳)
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">이름을 누르면 지도가 그 서점으로 이동해요.</p>
        <ul className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto pr-1">
          {shops.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={s.id === selectedId}
                onClick={() => setSelectedId(s.id)}
                className={cn(
                  "w-full rounded-md px-3 py-2 text-left hover:bg-secondary",
                  s.id === selectedId && "bg-moss text-primary-foreground hover:bg-moss",
                )}
              >
                {s.name}
                <span className="ml-2 text-sm opacity-80">{s.district}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="order-1 h-[60vh] min-h-80 overflow-hidden rounded-md border border-border lg:order-2" aria-label="서점 위치 지도" role="region">
        <LeafletMap shops={shops} selected={selected} onSelect={setSelectedId} />
      </div>
    </div>
  );
}
