"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MOOD_TAGS, saveShop, type Shop } from "@/lib/data";

const EMPTY: Shop = {
  id: "",
  name: "",
  description: "",
  address: "",
  lat: 37.5665,
  lng: 126.978,
  district: "",
  hasCafe: false,
  moodTags: [],
  hours: "",
  featured: false,
  createdAt: "",
};

export function ShopForm({ shop, onDone }: { shop?: Shop; onDone: (message: string) => void }) {
  const [form, setForm] = useState<Shop>(shop ?? EMPTY);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  // 눌렀던 버튼이 사라지므로 폼 제목으로 포커스를 옮긴다
  useEffect(() => heading.current?.focus(), []);
  const set = <K extends keyof Shop>(key: K, value: Shop[K]) => setForm({ ...form, [key]: value });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = (["name", "district", "address", "hours", "description"] as const).filter((k) => !form[k].trim());
    if (missing.length) return setError("이름, 지역, 주소, 영업시간, 소개를 모두 적어 주세요.");
    // 서울 근처 좌표만 받는다 (오타로 바다 한가운데 찍히는 것 방지)
    if (!(form.lat > 37 && form.lat < 38 && form.lng > 126 && form.lng < 128))
      return setError("위도는 37~38, 경도는 126~128 사이 숫자로 적어 주세요.");
    try {
      saveShop({
        ...form,
        id: form.id || `shop-${Date.now().toString(36)}`,
        createdAt: form.createdAt || new Date().toISOString().slice(0, 10),
      });
      onDone(shop ? `${form.name} 정보를 수정했어요.` : `${form.name}을(를) 등록했어요.`);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const text = (key: "name" | "district" | "address" | "hours", label: string, placeholder?: string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`shop-${key}`}>{label}</Label>
      <Input id={`shop-${key}`} value={form[key]} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} className="h-11" required />
    </div>
  );

  return (
    <section aria-labelledby="shop-form-title" className="flex flex-col gap-4">
      <h2 id="shop-form-title" ref={heading} tabIndex={-1} className="text-2xl font-semibold">
        {shop ? `${shop.name} 수정` : "서점 등록"}
      </h2>
      <form onSubmit={submit} noValidate className="grid max-w-3xl gap-4 rounded-md border border-border bg-card p-4 sm:grid-cols-2">
        {text("name", "이름")}
        {text("district", "지역 (구)", "예: 마포구")}
        {text("address", "주소")}
        {text("hours", "영업시간", "예: 화–일 12:00–20:00")}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shop-lat">위도</Label>
          <Input id="shop-lat" type="number" step="0.0001" value={form.lat} onChange={(e) => set("lat", Number(e.target.value))} className="h-11" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="shop-lng">경도</Label>
          <Input id="shop-lng" type="number" step="0.0001" value={form.lng} onChange={(e) => set("lng", Number(e.target.value))} className="h-11" />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="shop-description">소개</Label>
          <Textarea id="shop-description" value={form.description} onChange={(e) => set("description", e.target.value)} required />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium">분위기</legend>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {MOOD_TAGS.map((m) => (
              <label key={m} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-5 accent-moss"
                  checked={form.moodTags.includes(m)}
                  onChange={(e) => set("moodTags", e.target.checked ? [...form.moodTags, m] : form.moodTags.filter((x) => x !== m))}
                />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-5 accent-moss" checked={form.hasCafe} onChange={(e) => set("hasCafe", e.target.checked)} />
          카페 있음
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="size-5 accent-moss" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
          이번 주 추천에 올리기
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {error}
          </p>
        )}
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" className="h-11 px-4">
            {shop ? "수정 저장" : "등록하기"}
          </Button>
          <Button type="button" variant="outline" className="h-11 px-4" onClick={() => onDone("")}>
            취소
          </Button>
        </div>
      </form>
    </section>
  );
}
