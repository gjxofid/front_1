import Link from "next/link";
import { SearchForm } from "@/components/search-form";
import { ShopGrid } from "@/components/shop-grid";
import { SpineShelf } from "@/components/spine-shelf";
import { getThemes } from "@/lib/data";

export default function Home() {
  return (
    <div className="flex flex-col gap-14">
      <section aria-labelledby="hero-title" className="flex flex-col gap-6">
        <div className="max-w-2xl">
          <h1 id="hero-title" className="text-4xl leading-tight font-bold sm:text-5xl">
            오늘은 어느 책방에 갈까요
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            서울의 작은 서점과 북카페를 책등처럼 꽂아 두었어요. 하나를 골라 꺼내 보세요.
          </p>
        </div>
        <SpineShelf />
        <SearchForm />
      </section>

      <section aria-labelledby="featured-title" className="flex flex-col gap-5">
        <h2 id="featured-title" className="text-3xl font-bold">
          이번 주 추천 서점
        </h2>
        <ShopGrid featured />
      </section>

      <section aria-labelledby="themes-title" className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="themes-title" className="text-3xl font-bold">
            테마로 고르기
          </h2>
          <Link href="/themes" className="text-moss underline underline-offset-4">
            테마 전체 보기
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {getThemes().map((t) => (
            <li key={t.slug}>
              <Link
                href={`/themes/${t.slug}`}
                className="block h-full rounded-md border-l-4 border-moss bg-card p-5 hover:bg-secondary"
              >
                <span className="font-heading text-xl font-semibold text-walnut">{t.title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {t.description} 서점 {t.shopIds.length}곳.
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
