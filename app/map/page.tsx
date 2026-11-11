import type { Metadata } from "next";
import { MapView } from "./map-view";

export const metadata: Metadata = { title: "지도" };

export default function MapPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl font-bold">지도에서 찾기</h1>
      <MapView />
    </div>
  );
}
