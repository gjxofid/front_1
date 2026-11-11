import type { Metadata } from "next";
import { RecommendForm } from "./recommend-form";

export const metadata: Metadata = { title: "AI 책·서점 추천" };

export default function RecommendPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1>
        <span className="font-sans font-medium tracking-[-0.02em]">AI</span> 책<span className="-mx-[0.18em]">·</span>서점 추천
      </h1>
      <p className="max-w-[34em] text-muted-foreground">
        오늘 기분이나 요즘 읽고 싶은 책을 적어 주세요. 어울리는 책 세 권과 가 볼 만한 서점을 골라 드려요.
      </p>
      <RecommendForm />
    </div>
  );
}
