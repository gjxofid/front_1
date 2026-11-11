import { getShops } from "@/lib/data";
import { ShopDetail } from "./shop-detail";

// 예시 서점은 미리 HTML로 만들고, 관리자가 브라우저에서 추가한 서점은 요청 때 그린다
export const instant = false;
export const generateStaticParams = () => getShops().map((s) => ({ id: s.id }));

export default async function ShopPage({ params }: PageProps<"/shops/[id]">) {
  return <ShopDetail id={(await params).id} />;
}
