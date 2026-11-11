import type { Metadata } from "next";
import { AdminPanel } from "./admin-panel";

export const metadata: Metadata = { title: "관리" };

export default function AdminPage() {
  return <AdminPanel />;
}
