"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { getUser } from "@/lib/data";
import { useDB } from "@/lib/use-db";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shops", label: "서점 찾기" },
  { href: "/map", label: "지도" },
  { href: "/themes", label: "테마" },
  { href: "/recommend", label: "AI 추천" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const user = getUser(useDB());
  const [open, setOpen] = useState(false);
  const links = [
    ...NAV,
    ...(user?.role === "admin" ? [{ href: "/admin", label: "관리" }] : []),
    user ? { href: "/me", label: "내 서재" } : { href: "/login", label: "로그인" },
  ];

  return (
    <header className="relative border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="font-heading text-2xl font-medium text-walnut" onClick={() => setOpen(false)}>
          책방지도
        </Link>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md md:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
        <nav id="site-nav" aria-label="주 메뉴" className={cn("md:block", open ? "block" : "hidden")}>
          <ul className="absolute inset-x-0 top-full z-[1100] flex flex-col border-b border-border bg-background px-4 pb-4 md:static md:flex-row md:gap-1 md:border-0 md:p-0">
            {links.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-md px-3 py-2.5 hover:bg-secondary md:py-1.5",
                      active && "text-moss font-medium underline decoration-2 underline-offset-8",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
