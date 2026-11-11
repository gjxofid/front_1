import type { Metadata } from "next";
import { MyLibrary } from "./my-library";

export const metadata: Metadata = { title: "내 서재" };

export default function MePage() {
  return <MyLibrary />;
}
