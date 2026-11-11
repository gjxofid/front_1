import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <p className="font-heading text-7xl font-bold text-walnut" aria-hidden>
        404
      </p>
      <h1 className="text-3xl font-bold">이 서가에는 그런 책이 없어요</h1>
      <p className="text-muted-foreground">주소가 잘못되었거나 페이지가 옮겨졌어요.</p>
      <div className="flex gap-4">
        <Link href="/" className="text-moss underline underline-offset-4">
          홈으로 가기
        </Link>
        <Link href="/shops" className="text-moss underline underline-offset-4">
          서점 찾기
        </Link>
      </div>
    </div>
  );
}
