"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import { deleteReview, deleteShop, getReviews, getShop, getShops, getUser, type Shop } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import { ShopForm } from "./shop-form";

export function AdminPanel() {
  const db = useDB();
  const user = getUser(db);
  const [editing, setEditing] = useState<Shop | "new" | null>(null);
  const [status, setStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-bold">관리</h1>
        <p>관리자만 볼 수 있는 화면이에요. {user ? "지금 계정에는 관리자 권한이 없어요." : "관리자 계정으로 로그인해 주세요."}</p>
        <Link href="/login?next=/admin" className="self-start text-moss underline underline-offset-4">
          관리자 계정으로 로그인
        </Link>
      </div>
    );
  }

  const shops = getShops(db);
  const reviews = getReviews(undefined, db);

  return (
    <div className="flex flex-col gap-10">
      <h1 ref={heading} tabIndex={-1} className="text-4xl font-bold">
        관리
      </h1>
      <p role="status" className="text-moss">
        {status}
      </p>

      {editing ? (
        <ShopForm
          shop={editing === "new" ? undefined : editing}
          onDone={(msg) => {
            setEditing(null);
            setStatus(msg);
            heading.current?.focus();
          }}
        />
      ) : (
        <section aria-labelledby="shops-admin-title" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="shops-admin-title" className="text-2xl font-semibold">
              서점 {shops.length}곳
            </h2>
            <Button className="h-10" onClick={() => setEditing("new")}>
              서점 등록
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left">
              <thead className="border-b border-border text-sm text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2">이름</th>
                  <th scope="col">지역</th>
                  <th scope="col">추천</th>
                  <th scope="col"><span className="sr-only">작업</span></th>
                </tr>
              </thead>
              <tbody>
                {shops.map((s) => (
                  <tr key={s.id} className="border-b border-border">
                    <td className="py-2">
                      <Link href={`/shops/${s.id}`} className="underline underline-offset-4">
                        {s.name}
                      </Link>
                    </td>
                    <td>{s.district}</td>
                    <td>{s.featured ? "이번 주 추천" : ""}</td>
                    <td className="flex justify-end gap-2 py-2">
                      <Button variant="outline" size="sm" className="h-9" aria-label={`${s.name} 수정`} onClick={() => setEditing(s)}>
                        수정
                      </Button>
                      <ConfirmDelete
                        focusAfter={heading}
                        label={`${s.name} 삭제`}
                        title={`${s.name}을(를) 삭제할까요?`}
                        description="이 서점에 달린 리뷰도 함께 지워지고 되돌릴 수 없어요."
                        onConfirm={() => {
                          deleteShop(s.id);
                          setStatus(`${s.name}을(를) 삭제했어요.`);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="reviews-admin-title" className="flex flex-col gap-4">
        <h2 id="reviews-admin-title" className="text-2xl font-semibold">
          리뷰 {reviews.length}개
        </h2>
        <ul className="flex flex-col divide-y divide-border">
          {reviews.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 py-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  {getShop(r.shopId, db)?.name}, {r.nickname}, 별점 {r.rating}점, {r.createdAt}
                </p>
                <p>{r.body}</p>
              </div>
              <ConfirmDelete
                focusAfter={heading}
                label={`${r.nickname}님 리뷰 삭제`}
                title="이 리뷰를 삭제할까요?"
                description="삭제한 리뷰는 되돌릴 수 없어요."
                onConfirm={() => {
                  deleteReview(r.id);
                  setStatus("리뷰를 삭제했어요.");
                }}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
