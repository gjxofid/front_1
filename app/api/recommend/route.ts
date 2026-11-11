import { generateText, Output } from "ai";
import { z } from "zod";
import { getShops } from "@/lib/data";

const schema = z.object({
  books: z.array(z.object({ title: z.string(), author: z.string(), reason: z.string() })).max(3),
  shops: z.array(z.object({ id: z.string(), reason: z.string() })).max(3),
});
export type Recommendation = z.infer<typeof schema>;

export async function POST(req: Request) {
  // Vercel 배포에서는 OIDC 토큰으로도 인증된다
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
    return Response.json({ error: "NO_KEY" }, { status: 503 });
  }

  const body = (await req.json().catch(() => null)) as { mood?: unknown } | null;
  const mood = typeof body?.mood === "string" ? body.mood.trim() : "";
  if (!mood || mood.length > 500) {
    return Response.json({ error: "기분이나 취향을 1~500자로 적어 주세요." }, { status: 400 });
  }

  // shortcut: 프롬프트에는 예시 서점만 들어간다 (관리자가 브라우저에서 추가한 서점은 Supabase 연결 뒤 포함)
  const shops = getShops();
  const shopList = shops.map((s) => `${s.id} | ${s.name} | ${s.district} | ${s.moodTags.join(", ")} | ${s.description}`).join("\n");

  try {
    const { output } = await generateText({
      model: process.env.AI_GATEWAY_MODEL ?? "anthropic/claude-haiku-5.5",
      output: Output.object({ schema }),
      system:
        "너는 동네 서점 큐레이터다. 사용자의 기분과 취향에 맞는 실제로 출간된 책 3권과, 아래 목록에 있는 서점 중 2~3곳을 한국어로 추천한다. " +
        "서점 id는 목록에 있는 것만 쓴다. 추천 이유는 한두 문장으로 짧게 쓴다.\n\n서점 목록 (id | 이름 | 지역 | 분위기 | 소개):\n" +
        shopList,
      prompt: mood,
    });
    const known = new Set(shops.map((s) => s.id));
    return Response.json({ ...output, shops: output.shops.filter((s) => known.has(s.id)) } satisfies Recommendation);
  } catch (err) {
    console.error("recommend failed", err);
    return Response.json({ error: "AI 추천을 받아 오지 못했어요. 잠시 뒤 다시 시도해 주세요." }, { status: 502 });
  }
}
