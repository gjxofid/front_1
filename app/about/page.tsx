import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "사이트 소개" };

export default function AboutPage() {
  return (
    <div className="flex max-w-prose flex-col gap-4">
      <h1 className="text-4xl font-bold">책방지도를 소개해요</h1>
      <p>
        책방지도는 동네의 작은 서점과 북카페를 모아 보여 주는 곳이에요. 분위기와 지역으로 서점을 고르고, 다녀온 곳에는 리뷰를 남기고,
        가 보고 싶은 곳은 내 서재에 저장할 수 있어요.
      </p>
      <h2 className="mt-4 text-2xl font-semibold">지금 실린 서점에 대해</h2>
      <p>
        지금 보이는 서점 20곳은 화면을 만들기 위해 지어낸 예시예요. 이름, 주소, 리뷰 모두 실제 서점과 관계없어요. 지도의 위치도 동네만 맞춘
        대략적인 자리예요.
      </p>
      <h2 className="mt-4 text-2xl font-semibold">이용 방법</h2>
      <ul className="list-disc pl-5">
        <li>
          <Link href="/shops" className="text-moss underline underline-offset-4">서점 찾기</Link>에서 지역, 분위기, 카페 여부로 고를 수 있어요.
        </li>
        <li>
          <Link href="/map" className="text-moss underline underline-offset-4">지도</Link>에서 서점 위치를 한눈에 볼 수 있어요.
        </li>
        <li>
          <Link href="/recommend" className="text-moss underline underline-offset-4">AI 추천</Link>에 오늘 기분을 적으면 책과 서점을 골라 줘요.
        </li>
      </ul>
      <p className="text-sm text-muted-foreground">지도 데이터: © OpenStreetMap 기여자</p>
    </div>
  );
}
