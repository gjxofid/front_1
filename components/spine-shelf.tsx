"use client";

import Link from "next/link";
import { getShops } from "@/lib/data";
import { spineColor } from "@/lib/colors";
import { useDB } from "@/lib/use-db";

export function SpineShelf() {
  const shops = getShops(useDB());
  return (
    <nav aria-label={`서가에 꽂힌 서점 ${shops.length}곳`} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max items-end gap-1 border-b-8 border-walnut pt-4">
        {shops.map((shop, i) => (
          <li key={shop.id}>
            <Link
              href={`/shops/${shop.id}`}
              className="spine flex w-11 items-start justify-center rounded-t-sm px-1 py-3 font-heading text-[15px] font-semibold tracking-wider text-[#f7f1e4]"
              style={{ backgroundColor: spineColor(shop.id), height: `${170 + ((i * 37) % 70)}px` }}
            >
              {shop.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
