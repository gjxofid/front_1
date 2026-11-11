"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { ShopGrid } from "@/components/shop-grid";
import { deleteReview, getBookmarks, getReviews, getShop, getUser, logout } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import { stars } from "@/app/shops/[id]/reviews";

export function MyLibrary() {
  const router = useRouter();
  const db = useDB();
  const user = getUser(db);
  const reviewsHeading = useRef<HTMLHeadingElement>(null);

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        <h1>내 서재</h1>
        <p>저장한 서점과 내가 쓴 리뷰를 보려면 로그인해 주세요.</p>
        <Link href="/login?next=/me" className="self-start text-moss underline underline-offset-4">
          로그인하러 가기
        </Link>
      </div>
    );
  }

  const bookmarks = getBookmarks(db);
  const myReviews = getReviews(undefined, db).filter((r) => r.userEmail === user.email);

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-1">
        <h1>
          {/* 영문 닉네임이 명조 사이에서 튀지 않게 본문 글꼴로 */}
          <span className="font-sans font-semibold tracking-[-0.03em]">{user.nickname}</span>님의 서재
        </h1>
        <p className="text-muted-foreground">
          {user.email}
          <span aria-hidden> </span>
          <button
            type="button"
            className="ml-2 text-sm underline underline-offset-4 hover:text-foreground"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            로그아웃
          </button>
        </p>
      </div>

      <section aria-labelledby="saved-title" className="flex flex-col gap-4">
        <h2 id="saved-title">
          저장한 서점 {bookmarks.length}곳
        </h2>
        {bookmarks.length === 0 ? (
          <p className="text-muted-foreground">
            아직 저장한 서점이 없어요.{" "}
            <Link href="/shops" className="text-moss underline underline-offset-4">
              서점 찾기
            </Link>
            에서 마음에 드는 곳을 저장해 보세요.
          </p>
        ) : (
          <ShopGrid
            ids={bookmarks}
            tail={
              <Link
                href="/shops"
                className="flex min-h-40 w-full items-center justify-center rounded-md border border-dashed border-input text-muted-foreground hover:border-moss hover:text-moss"
              >
                서점 더 둘러보기
              </Link>
            }
          />
        )}
      </section>

      <section aria-labelledby="my-reviews-title" className="flex max-w-prose flex-col gap-4">
        <h2 id="my-reviews-title" ref={reviewsHeading} tabIndex={-1}>
          내가 쓴 리뷰 {myReviews.length}개
        </h2>
        {myReviews.length === 0 ? (
          <p className="text-muted-foreground">아직 쓴 리뷰가 없어요. 다녀온 서점 페이지에서 리뷰를 남길 수 있어요.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {myReviews.map((r) => (
              <li key={r.id} className="py-4">
                <p className="flex flex-wrap items-center gap-x-3">
                  <Link href={`/shops/${r.shopId}`} className="font-medium underline underline-offset-4">
                    {getShop(r.shopId, db)?.name ?? "삭제된 서점"}
                  </Link>
                  <span className="text-walnut" aria-hidden>
                    {stars(r.rating)}
                  </span>
                  <span className="sr-only">별점 {r.rating}점</span>
                  <span className="text-sm text-muted-foreground">{r.createdAt}</span>
                </p>
                <p className="mt-1">{r.body}</p>
                <ConfirmDelete
                  focusAfter={reviewsHeading}
                  label={`${getShop(r.shopId, db)?.name ?? "삭제된 서점"} 리뷰 삭제`}
                  title="이 리뷰를 삭제할까요?"
                  description="삭제한 리뷰는 되돌릴 수 없어요."
                  onConfirm={() => deleteReview(r.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
