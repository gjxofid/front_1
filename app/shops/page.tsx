import type { Metadata } from "next";
import { ShopsBrowser } from "./shops-browser";

export const metadata: Metadata = { title: "서점 찾기" };

export default function ShopsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-4xl font-bold">서점 찾기</h1>
      <ShopsBrowser />
    </div>
  );
}
