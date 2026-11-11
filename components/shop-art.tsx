import { spineColor } from "@/lib/colors";
import type { Shop } from "@/lib/data";

/** id로 시드를 만들어 서점마다 책 배열이 늘 같게 나온다 */
function random(id: string) {
  let seed = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
}

type Book = { x: number; w: number; h: number; fill: string; o: number };

/** 왼쪽 아래에 넓은 책 5~8권만, 서점 색의 밝고 어두운 두 톤으로 조용하게 (카드·상세 공통) */
function shelf(id: string): Book[] {
  const rand = random(id);
  const count = 5 + Math.floor(rand() * 4);
  const books: Book[] = [];
  let x = 20;
  for (let i = 0; i < count; i++) {
    const w = 22 + Math.round(rand() * 16);
    const light = rand() < 0.6;
    books.push({ x, w, h: 30 + Math.round(rand() * 30), fill: light ? "#f7f1e4" : "#000", o: light ? 0.14 + rand() * 0.1 : 0.14 });
    x += w + 3;
  }
  return books;
}

/** 카드 위쪽 색 띠: 서점마다 다른 책등 몇 권. 사진 대신 쓰며, 실제 사진은 Supabase Storage 연결 뒤(4단계) 붙인다.
 *  카드에는 서점 이름이 바로 옆에 있으므로 스크린 리더에서 숨긴다 */
export function ShopArt({ shop, className }: { shop: Shop; className?: string }) {
  const color = spineColor(shop.id);
  const width = 640;
  const books = shelf(shop.id);
  return (
    <svg viewBox={`0 0 ${width} 80`} preserveAspectRatio="xMinYMax slice" aria-hidden className={className}>
      <rect width={width} height="80" fill={color} />
      {books.map((b) => (
        <rect key={b.x} x={b.x} y={76 - b.h} width={b.w} height={b.h} fill={b.fill} opacity={b.o} rx="1" />
      ))}
      <rect y="76" width={width} height="4" fill="#2a1e16" opacity="0.35" />
    </svg>
  );
}

/** 상세 페이지용: 색 띠 없이 페이지 바탕 위 선반에 그 서점 색 책 몇 권 (홈의 책 더미와 같은 선반선) */
export function ShopShelf({ shop }: { shop: Shop }) {
  const color = spineColor(shop.id);
  const books = shelf(shop.id);
  const end = books[books.length - 1];
  const width = end.x + end.w + 20;
  return (
    <div className="w-full max-w-sm border-b-[3px] border-walnut">
      <svg viewBox={`0 0 ${width} 76`} role="img" aria-label={`${shop.name}의 서가를 나타낸 그림`} className="block h-16 w-auto sm:h-20">
        {books.map((b, i) => (
          <rect key={b.x} x={b.x} y={76 - b.h} width={b.w} height={b.h} fill={color} opacity={[1, 0.78, 0.6][i % 3]} rx="1.5" />
        ))}
      </svg>
    </div>
  );
}
