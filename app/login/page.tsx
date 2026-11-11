import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 py-8">
      <h1 className="text-center text-3xl font-bold">로그인</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
