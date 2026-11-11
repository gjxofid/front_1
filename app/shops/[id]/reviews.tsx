"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addReview, deleteReview, getReviews, getUser } from "@/lib/data";
import { useDB } from "@/lib/use-db";

export const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export function Reviews({ shopId }: { shopId: string }) {
  const db = useDB();
  const user = getUser(db);
  const reviews = getReviews(shopId, db);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setError("별점을 골라 주세요.");
    if (!body.trim()) return setError("리뷰 내용을 적어 주세요.");
    try {
      addReview(shopId, rating, body);
      setRating(0);
      setBody("");
      setError("");
      setMessage("리뷰를 올렸어요.");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <section aria-labelledby="reviews-title" className="flex max-w-prose flex-col gap-4">
      <h2 id="reviews-title" ref={heading} tabIndex={-1} className="text-2xl font-semibold">
        리뷰 {reviews.length}개
      </h2>

      {user ? (
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-md border border-border bg-card p-4" noValidate>
          <fieldset>
            <legend className="mb-1 text-sm font-medium">별점</legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer rounded px-1 text-2xl text-walnut has-focus-visible:outline-2 has-focus-visible:outline-moss">
                  <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
                  <span aria-hidden>{n <= rating ? "★" : "☆"}</span>
                  <span className="sr-only">{n}점</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="review-body">리뷰</Label>
            <Textarea
              id="review-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={500}
              placeholder="분위기, 좋았던 자리, 고른 책 이야기를 남겨 주세요."
              aria-invalid={!!error && !body.trim()}
              aria-describedby={error ? "review-error" : undefined}
            />
          </div>
          {error && (
            <p id="review-error" role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
          <Button type="submit" className="h-11 self-start px-4">
            리뷰 올리기
          </Button>
        </form>
      ) : (
        <p className="rounded-md border border-border bg-card p-4">
          리뷰를 쓰려면{" "}
          <Link href={`/login?next=/shops/${shopId}`} className="text-moss underline underline-offset-4">
            로그인
          </Link>
          해 주세요.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="text-muted-foreground">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {reviews.map((r) => (
            <li key={r.id} className="py-4">
              <p className="flex flex-wrap items-center gap-x-3">
                <span className="text-walnut" aria-hidden>
                  {stars(r.rating)}
                </span>
                <span className="sr-only">별점 {r.rating}점</span>
                <span className="font-medium">{r.nickname}</span>
                <span className="text-sm text-muted-foreground">{r.createdAt}</span>
              </p>
              <p className="mt-1">{r.body}</p>
              {user && (user.role === "admin" || user.email === r.userEmail) && (
                <ConfirmDelete
                  focusAfter={heading}
                  label={`${r.nickname}님 리뷰 삭제`}
                  title="이 리뷰를 삭제할까요?"
                  description="삭제한 리뷰는 되돌릴 수 없어요."
                  onConfirm={() => deleteReview(r.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
