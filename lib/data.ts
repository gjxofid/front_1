import { SEED_REVIEWS, SEED_SHOPS, SEED_THEMES, type Review, type Shop } from "./seed";

export type { Review, Shop, Theme } from "./seed";
export { MOOD_TAGS } from "./seed";

export type User = { email: string; nickname: string; role: "user" | "admin" };

export type DB = {
  shops: Shop[];
  reviews: Review[];
  bookmarks: Record<string, string[]>; // 이메일 -> 서점 id 목록
  user: User | null;
};

// shortcut: localStorage until Supabase is connected (phase 4)
// 이 파일의 함수 이름은 그대로 두고 안쪽만 Supabase 호출로 바꾸면 된다.
const KEY = "chaekbang-db-v1";
export const ADMIN_EMAIL = "admin@chaekbang.kr";

export const SEED_DB: DB = { shops: SEED_SHOPS, reviews: SEED_REVIEWS, bookmarks: {}, user: null };

let cache: DB | null = null;
const listeners = new Set<() => void>();

/** 현재 데이터. 서버에서는 항상 예시 데이터를 돌려준다. */
export function loadDB(): DB {
  if (typeof window === "undefined") return SEED_DB;
  if (!cache) {
    try {
      const raw = window.localStorage.getItem(KEY);
      cache = raw ? { ...SEED_DB, ...(JSON.parse(raw) as DB) } : SEED_DB;
    } catch {
      cache = SEED_DB;
    }
  }
  return cache;
}

function saveDB(next: DB) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장 공간이 막힌 브라우저(사생활 보호 모드 등)에서는 이번 방문 동안만 메모리에 유지된다.
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

// ---- 읽기 ----
export const getShops = (db = loadDB()) => db.shops;
export const getShop = (id: string, db = loadDB()) => db.shops.find((s) => s.id === id);
export const getThemes = () => SEED_THEMES;
export const getTheme = (slug: string) => SEED_THEMES.find((t) => t.slug === slug);
export const getThemeShops = (slug: string, db = loadDB()) =>
  (getTheme(slug)?.shopIds ?? []).map((id) => getShop(id, db)).filter((s): s is Shop => !!s);
export const getFeaturedShops = (db = loadDB()) => db.shops.filter((s) => s.featured);
export const getDistricts = (db = loadDB()) => [...new Set(db.shops.map((s) => s.district))].sort();
export const getReviews = (shopId?: string, db = loadDB()) =>
  db.reviews
    .filter((r) => !shopId || r.shopId === shopId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const getUser = (db = loadDB()) => db.user;
export const getBookmarks = (db = loadDB()) => (db.user ? (db.bookmarks[db.user.email] ?? []) : []);

export function getRating(shopId: string, db = loadDB()) {
  const list = db.reviews.filter((r) => r.shopId === shopId);
  const avg = list.length ? list.reduce((sum, r) => sum + r.rating, 0) / list.length : 0;
  return { avg, count: list.length };
}

// ---- 쓰기 ----
export function login(email: string) {
  const clean = email.trim().toLowerCase();
  const user: User = {
    email: clean,
    nickname: clean.split("@")[0],
    role: clean === ADMIN_EMAIL ? "admin" : "user",
  };
  saveDB({ ...loadDB(), user });
  return user;
}

export const logout = () => saveDB({ ...loadDB(), user: null });

/** 저장 상태를 바꾸고 바뀐 뒤 저장 여부를 돌려준다. 로그인하지 않았으면 null. */
export function toggleBookmark(shopId: string): boolean | null {
  const db = loadDB();
  if (!db.user) return null;
  const mine = db.bookmarks[db.user.email] ?? [];
  const saved = !mine.includes(shopId);
  const next = saved ? [...mine, shopId] : mine.filter((id) => id !== shopId);
  saveDB({ ...db, bookmarks: { ...db.bookmarks, [db.user.email]: next } });
  return saved;
}

export function addReview(shopId: string, rating: number, body: string) {
  const db = loadDB();
  if (!db.user) throw new Error("로그인이 필요해요.");
  if (rating < 1 || rating > 5 || !body.trim()) throw new Error("별점과 내용을 입력해 주세요.");
  const review: Review = {
    id: crypto.randomUUID(),
    shopId,
    userEmail: db.user.email,
    nickname: db.user.nickname,
    rating,
    body: body.trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  saveDB({ ...db, reviews: [review, ...db.reviews] });
}

/** 본인 리뷰이거나 관리자일 때만 지운다 (Supabase에서는 RLS가 같은 규칙을 맡는다). */
export function deleteReview(id: string) {
  const db = loadDB();
  const review = db.reviews.find((r) => r.id === id);
  if (!review || !db.user || (db.user.role !== "admin" && review.userEmail !== db.user.email)) return;
  saveDB({ ...db, reviews: db.reviews.filter((r) => r.id !== id) });
}

export function saveShop(shop: Shop) {
  const db = loadDB();
  if (db.user?.role !== "admin") throw new Error("관리자만 서점을 수정할 수 있어요.");
  const exists = db.shops.some((s) => s.id === shop.id);
  const shops = exists ? db.shops.map((s) => (s.id === shop.id ? shop : s)) : [...db.shops, shop];
  saveDB({ ...db, shops });
}

export function deleteShop(id: string) {
  const db = loadDB();
  if (db.user?.role !== "admin") throw new Error("관리자만 서점을 삭제할 수 있어요.");
  saveDB({
    ...db,
    shops: db.shops.filter((s) => s.id !== id),
    reviews: db.reviews.filter((r) => r.shopId !== id),
    bookmarks: Object.fromEntries(Object.entries(db.bookmarks).map(([email, ids]) => [email, ids.filter((x) => x !== id)])),
  });
}
