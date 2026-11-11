"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_EMAIL, login } from "@/lib/data";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 로그인 뒤 이동할 주소. 같은 사이트 안의 경로만 허용한다 (//evil.com, /\\evil.com 같은 우회 차단). */
function safeNext(next: string) {
  if (!next.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(next)) return "/me";
  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : "/me";
  } catch {
    return "/me";
  }
}

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "";
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("이메일 주소를 example@domain.com 형식으로 적어 주세요.");
    login(email);
    router.push(safeNext(next));
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-md border border-border bg-card p-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">이메일</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11"
          aria-invalid={!!error}
          aria-describedby={error ? "email-error" : "email-hint"}
        />
        {error ? (
          <p id="email-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : (
          <p id="email-hint" className="text-sm text-muted-foreground">
            처음이면 이 이메일로 바로 가입돼요.
          </p>
        )}
      </div>
      <Button type="submit" className="h-11">
        이메일로 로그인
      </Button>
      {/* shortcut: 비밀번호·메일 인증 없음. Supabase Auth(4단계) 연결 시 매직 링크로 바꾼다 */}
      <p className="text-sm text-muted-foreground">
        지금은 체험판이라 메일 인증 없이 로그인돼요. 관리자 화면을 보려면 <strong>{ADMIN_EMAIL}</strong>로 로그인하세요.
      </p>
    </form>
  );
}
