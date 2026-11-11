"use client";

import { useSyncExternalStore } from "react";
import { loadDB, SEED_DB, subscribe } from "./data";

/** 클라이언트 컴포넌트에서 데이터 변경(리뷰·저장·로그인)을 바로 반영한다. 첫 렌더는 서버와 같은 예시 데이터. */
export function useDB() {
  return useSyncExternalStore(subscribe, loadDB, () => SEED_DB);
}
