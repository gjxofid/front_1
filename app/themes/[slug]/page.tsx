import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShopGrid } from "@/components/shop-grid";
import { getTheme, getThemes } from "@/lib/data";

// 알 수 없는 slug는 404로 끝나므로 기다려도 된다
export const instant = false;
export const generateStaticParams = () => getThemes().map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: PageProps<"/themes/[slug]">): Promise<Metadata> {
  return { title: getTheme((await params).slug)?.title };
}

export default async function ThemePage({ params }: PageProps<"/themes/[slug]">) {
  const theme = getTheme((await params).slug);
  if (!theme) notFound();
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        <Link href="/themes" className="underline underline-offset-4">
          큐레이션 테마
        </Link>
      </p>
      <h1 className="text-4xl font-bold">{theme.title}</h1>
      <p className="max-w-prose text-lg text-muted-foreground">{theme.description}</p>
      <h2 className="sr-only">이 테마의 서점</h2>
      <ShopGrid ids={theme.shopIds} />
    </div>
  );
}
