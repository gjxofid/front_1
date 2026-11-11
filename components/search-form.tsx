import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** JS 없이도 동작하는 검색: /shops?q=... 로 이동 */
export function SearchForm({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form role="search" action="/shops" className="flex max-w-xl gap-2">
      <label htmlFor="home-search" className="sr-only">
        서점 이름, 동네, 분위기로 검색
      </label>
      <Input
        id="home-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="예: 망원, 시집, 심야"
        className="h-11 bg-card"
      />
      <Button type="submit" className="h-11 px-4">
        <Search aria-hidden />
        검색
      </Button>
    </form>
  );
}
