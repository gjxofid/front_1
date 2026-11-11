"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getShop } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import type { Recommendation } from "@/app/api/recommend/route";

const EXAMPLES = ["비 오는 오후, 조용히 시집을 읽고 싶어요", "퇴근하고 머리를 식힐 가벼운 소설", "아이와 같이 볼 그림책"];

export function RecommendForm() {
  const db = useDB();
  const [mood, setMood] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<"NO_KEY" | string>("");
  const [result, setResult] = useState<Recommendation | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mood.trim()) return setError("기분이나 취향을 한 줄 이상 적어 주세요.");
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "추천을 받아 오지 못했어요.");
      else setResult(data);
    } catch {
      setError("서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={submit} noValidate className="flex flex-col gap-3 rounded-md border border-border bg-card p-4">
        <Label htmlFor="mood">오늘의 기분이나 취향</Label>
        <Textarea id="mood" value={mood} onChange={(e) => setMood(e.target.value)} maxLength={500} rows={3} placeholder="예: 비 오는 날 혼자 읽을 짧은 소설" />
        <div role="group" aria-labelledby="examples-label" className="flex flex-col gap-2">
          <p id="examples-label" className="text-sm text-muted-foreground">
            이렇게 적어 보세요 (누르면 입력돼요)
          </p>
          <ul className="flex flex-col gap-1.5">
            {EXAMPLES.map((ex) => (
              <li key={ex}>
                <button
                  type="button"
                  onClick={() => setMood(ex)}
                  className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-left text-sm hover:border-moss hover:bg-secondary"
                >
                  {ex}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <Button type="submit" className="h-11 self-start px-4" disabled={loading}>
          {loading ? "추천을 고르는 중…" : "추천 받기"}
        </Button>
      </form>

      <div aria-live="polite">
        {error === "NO_KEY" ? (
          <div role="alert" className="rounded-md border-l-4 border-walnut bg-card p-4">
            <p className="font-medium">AI 추천을 쓰려면 AI Gateway 키가 필요해요.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              서버 환경 변수 <code>AI_GATEWAY_API_KEY</code>가 아직 설정되지 않았어요. 사이트 관리자가 <code>.env.local</code> 또는 Vercel
              환경 변수에 키를 넣으면 바로 동작해요.
            </p>
          </div>
        ) : error ? (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        ) : null}

        {!result && !error && (
          // 결과가 놓일 자리: 홈의 책 더미를 흐리게 그린 것
          <div className="flex flex-col gap-1">
            <div aria-hidden className={`flex flex-col gap-1 border-b-[3px] border-walnut/20 pb-px ${loading ? "motion-safe:animate-pulse" : ""}`}>
              {["w-full bg-walnut/15", "ml-[5%] w-[90%] bg-moss/15", "ml-[2%] w-[94%] bg-walnut/10"].map((shape) => (
                <div key={shape} className={`h-10 rounded-[3px] ${shape}`} />
              ))}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{loading ? "추천을 고르는 중이에요." : "추천 결과가 여기에 놓여요."}</p>
          </div>
        )}

        {result && (
          <div className="flex flex-col gap-6">
            <section aria-labelledby="rec-books">
              <h2 id="rec-books" className="mb-3">
                어울리는 책
              </h2>
              <ul className="flex flex-col gap-3">
                {result.books.map((b) => (
                  <li key={b.title} className="border-l-4 border-moss pl-3">
                    <p className="font-heading text-lg font-medium">
                      {b.title} <span className="text-base font-normal text-muted-foreground">{b.author}</span>
                    </p>
                    <p>{b.reason}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="rec-shops">
              <h2 id="rec-shops" className="mb-3">
                가 볼 만한 서점
              </h2>
              <ul className="flex flex-col gap-3">
                {result.shops.map((s) => (
                  <li key={s.id} className="border-l-4 border-walnut pl-3">
                    <Link href={`/shops/${s.id}`} className="font-heading text-lg font-medium underline underline-offset-4">
                      {getShop(s.id, db)?.name ?? s.id}
                    </Link>
                    <p>{s.reason}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
