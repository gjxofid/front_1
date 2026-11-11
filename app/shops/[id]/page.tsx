import { Suspense } from "react";
import { ShopDetail } from "./shop-detail";

export default function ShopPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">서점 정보를 불러오는 중이에요.</p>}>
      <ShopDetail />
    </Suspense>
  );
}
