import { spineColor } from "@/lib/colors";
import type { Shop } from "@/lib/data";

/** 사진 대신 쓰는 가게 앞 그림. 실제 사진은 Supabase Storage 연결 뒤(4단계) 붙인다. */
export function ShopArt({ shop, className }: { shop: Shop; className?: string }) {
  const color = spineColor(shop.id);
  // 서점마다 책 높이가 달라 보이도록 id에서 숫자를 뽑는다
  const heights = [...shop.id].slice(0, 9).map((c) => 18 + (c.charCodeAt(0) % 14));
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={`${shop.name} 가게 앞 그림`} className={className}>
      <rect width="320" height="180" fill={color} />
      <rect x="0" y="0" width="320" height="26" fill="#000" opacity="0.18" />
      <rect x="40" y="48" width="240" height="132" fill="#f7f1e4" opacity="0.92" />
      {[0, 1].map((row) =>
        heights.map((h, i) => (
          <rect
            key={`${row}-${i}`}
            x={56 + i * 24}
            y={(row ? 160 : 108) - h}
            width="16"
            height={h}
            fill={i % 3 === 0 ? color : i % 3 === 1 ? "#7d5e37" : "#2a1e16"}
            opacity={0.85}
          />
        )),
      )}
      <rect x="48" y="108" width="224" height="3" fill="#2a1e16" opacity="0.5" />
      <rect x="48" y="160" width="224" height="3" fill="#2a1e16" opacity="0.5" />
      {shop.hasCafe && <circle cx="262" cy="66" r="8" fill={color} opacity="0.8" />}
    </svg>
  );
}
