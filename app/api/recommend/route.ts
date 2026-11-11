import { generateText, Output } from "ai";
import { z } from "zod";
import { getShops } from "@/lib/data";

const schema = z.object({
  books: z.array(z.object({ title: z.string().max(100), author: z.string().max(100), reason: z.string().max(300) })).max(3),
  shops: z.array(z.object({ id: z.string().max(60), reason: z.string().max(300) })).max(3),
});
export type Recommendation = z.infer<typeof schema>;

// shortcut: per-instance in-memory limit (resets on cold start, not shared across instances); move to a shared store (e.g. Redis) or Vercel BotID before production
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const MAX_GLOBAL_PER_WINDOW = 60; // IP를 바꿔 가며 보내도 전체 비용이 이 이상 늘지 않게
const hits = new Map<string, number[]>();

function rateLimited(key: string, max: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (key !== "*" && !hits.has(key) && hits.size >= 10_000) {
    // 메모리 폭주 방지: 1분이 지난 기록부터 지우고, 그래도 가득 차면 새 IP를 거절
    for (const [k, ts] of hits) if (now - ts[ts.length - 1] >= WINDOW_MS) hits.delete(k);
    if (hits.size >= 10_000) return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

export async function POST(req: Request) {
  // x-forwarded-for의 첫 값은 요청자가 위조할 수 있다. x-real-ip는 Vercel이 직접 넣는 값이다.
  const ip = req.headers.get("x-real-ip") ?? "unknown";
  if (rateLimited(ip, MAX_PER_WINDOW)) {
    return Response.json({ error: "요청이 너무 많아요. 1분 뒤에 다시 시도해 주세요." }, { status: 429 });
  }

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

  // 전체 한도는 IP 한도를 통과해 실제로 모델에 보내는 요청만 센다
  if (rateLimited("*", MAX_GLOBAL_PER_WINDOW)) {
    return Response.json({ error: "지금 요청이 몰려 있어요. 1분 뒤에 다시 시도해 주세요." }, { status: 429 });
  }

  try {
    const { output } = await generateText({
      model: process.env.AI_GATEWAY_MODEL ?? "anthropic/claude-haiku-5.5",
      output: Output.object({ schema }),
      maxOutputTokens: 4000, // 모델의 사고(thinking) 토큰도 여기에 포함된다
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
