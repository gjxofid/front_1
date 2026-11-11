import Link from "next/link";
import { BookPile } from "@/components/book-pile";
import { SearchForm } from "@/components/search-form";
import { ThemeList } from "@/components/theme-list";

export default function Home() {
  return (
    <div className="flex flex-col gap-16 sm:gap-20">
      <section aria-labelledby="hero-title" className="grid items-end gap-10 pt-2 md:grid-cols-[1.15fr_1fr] md:gap-16 md:pt-8">
        <div className="flex flex-col gap-5">
          <h1 id="hero-title">오늘은 어느 책방에 갈까요</h1>
          <p className="max-w-md text-lg text-muted-foreground">서울의 작은 서점과 북카페를 동네와 분위기로 골라 보세요.</p>
          <SearchForm />
        </div>
        <section aria-labelledby="featured-title" className="flex flex-col gap-3">
          <h2 id="featured-title" className="font-sans text-sm font-medium text-muted-foreground">
            이번 주 추천 서점
          </h2>
          <BookPile />
        </section>
      </section>

      <section aria-labelledby="themes-title" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="themes-title">테마로 고르기</h2>
          <Link href="/themes" className="text-sm text-moss underline underline-offset-4">
            테마 전체 보기
          </Link>
        </div>
        <ThemeList />
      </section>
    </div>
  );
}
