import { spineColor } from "@/lib/colors";
import type { Shop } from "@/lib/data";

/** id로 시드를 만들어 서점마다 책 배열이 늘 같게 나온다 */
function random(id: string) {
  let seed = [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => ((seed = (seed * 1103515245 + 12345) >>> 0) % 1000) / 1000;
}

type Book = { x: number; w: number; h: number; fill: string; o: number };

/** 상세 페이지용: 띠 전체를 채운 책등 한 줄 */
function fullShelf(id: string): Book[] {
  const rand = random(id);
  const tones = ["#f7f1e4", "#e4d9c3", "#2a1e16"];
  const books: Book[] = [];
  for (let x = 12; x < 628; ) {
    const w = 9 + Math.round(rand() * 12);
    const t = rand();
    books.push({ x, w, h: 34 + Math.round(rand() * 34), fill: tones[t < 0.45 ? 0 : t < 0.8 ? 1 : 2], o: 0.25 + rand() * 0.35 });
    x += w + (rand() < 0.15 ? 8 : 2);
  }
  return books;
}

/** 카드용: 왼쪽 아래에 넓은 책 5~8권만, 서점 색의 밝고 어두운 두 톤으로 조용하게 */
function cardShelf(id: string): Book[] {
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

/** 서점마다 다른 책등 그림. 사진 대신 쓰는 띠이며, 실제 사진은 Supabase Storage 연결 뒤(4단계) 붙인다.
 *  decorative: 카드처럼 옆에 서점 이름이 이미 있으면 스크린 리더에서 숨긴다 */
export function ShopArt({ shop, className, decorative }: { shop: Shop; className?: string; decorative?: boolean }) {
  const color = spineColor(shop.id);
  const books = decorative ? cardShelf(shop.id) : fullShelf(shop.id);
  return (
    <svg viewBox="0 0 640 80" preserveAspectRatio="xMinYMax slice" {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": `${shop.name}의 서가를 나타낸 그림` })} className={className}>
      <rect width="640" height="80" fill={color} />
      {books.map((b) => (
        <rect key={b.x} x={b.x} y={76 - b.h} width={b.w} height={b.h} fill={b.fill} opacity={b.o} rx="1" />
      ))}
      <rect y="76" width="640" height="4" fill="#2a1e16" opacity="0.35" />
    </svg>
  );
}
